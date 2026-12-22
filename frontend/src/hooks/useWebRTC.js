import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

export const useWebRTC = ({ socket, meetingId, initialAudio = true, initialVideo = true }) => {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [audioEnabled, setAudioEnabled] = useState(initialAudio);
  const [videoEnabled, setVideoEnabled] = useState(initialVideo);
  const [screenSharing, setScreenSharing] = useState(false);
  const [connectionState, setConnectionState] = useState('new');

  const peerRef = useRef(null);
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);
  const remoteSocketIdRef = useRef(null);
  const pendingCandidatesRef = useRef([]);

  const attachLocalTracks = useCallback((pc, stream) => {
    if (!pc || !stream) return;
    const existingSenders = pc.getSenders();
    stream.getTracks().forEach((track) => {
      const alreadyAdded = existingSenders.some((s) => s.track?.id === track.id);
      if (!alreadyAdded) {
        pc.addTrack(track, stream);
      }
    });
  }, []);

  const createPeerConnection = useCallback(
    (targetSocketId) => {
      if (peerRef.current) {
        peerRef.current.close();
      }
      if (targetSocketId) {
        remoteSocketIdRef.current = targetSocketId;
      }

      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

      pc.onicecandidate = (event) => {
        if (event.candidate && socket && meetingId) {
          socket.emit('ice-candidate', {
            meetingId,
            toSocketId: remoteSocketIdRef.current,
            candidate: event.candidate,
          });
        }
      };

      pc.ontrack = (event) => {
        const [stream] = event.streams;
        if (stream) {
          setRemoteStream(stream);
        }
      };

      pc.onconnectionstatechange = () => {
        setConnectionState(pc.connectionState);
      };

      if (localStreamRef.current) {
        attachLocalTracks(pc, localStreamRef.current);
      }

      peerRef.current = pc;
      return pc;
    },
    [attachLocalTracks, meetingId, socket]
  );

  const initMedia = useCallback(
    async ({ audio = initialAudio, video = initialVideo, audioDeviceId, videoDeviceId } = {}) => {
      try {
        const audioConstraints = {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          ...(audioDeviceId ? { deviceId: { exact: audioDeviceId } } : {}),
        };

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: audioConstraints,
          video: videoDeviceId
            ? { deviceId: { exact: videoDeviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }
            : { width: { ideal: 1280 }, height: { ideal: 720 } },
        });

        stream.getAudioTracks().forEach((t) => {
          t.enabled = audio;
        });
        stream.getVideoTracks().forEach((t) => {
          t.enabled = video;
        });

        localStreamRef.current = stream;
        setLocalStream(stream);
        setAudioEnabled(audio);
        setVideoEnabled(video);
        return stream;
      } catch (err) {
        toast.error('Could not access camera or microphone. Check browser permissions.');
        throw err;
      }
    },
    [initialAudio, initialVideo]
  );

  const createAndSendOffer = useCallback(
    async (targetSocketId) => {
      const pc = createPeerConnection(targetSocketId);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket?.emit('offer', {
        meetingId,
        toSocketId: targetSocketId,
        offer,
      });
    },
    [createPeerConnection, meetingId, socket]
  );

  const handleOffer = useCallback(
    async ({ fromSocketId, offer }) => {
      const pc = createPeerConnection(fromSocketId);
      await pc.setRemoteDescription(new RTCSessionDescription(offer));

      for (const candidate of pendingCandidatesRef.current) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      }
      pendingCandidatesRef.current = [];

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket?.emit('answer', {
        meetingId,
        toSocketId: fromSocketId,
        answer,
      });
    },
    [createPeerConnection, meetingId, socket]
  );

  const handleAnswer = useCallback(async ({ answer }) => {
    const pc = peerRef.current;
    if (!pc) return;
    await pc.setRemoteDescription(new RTCSessionDescription(answer));
    for (const candidate of pendingCandidatesRef.current) {
      await pc.addIceCandidate(new RTCIceCandidate(candidate));
    }
    pendingCandidatesRef.current = [];
  }, []);

  const handleIceCandidate = useCallback(async ({ candidate }) => {
    const pc = peerRef.current;
    if (!pc || !pc.remoteDescription) {
      pendingCandidatesRef.current.push(candidate);
      return;
    }
    try {
      await pc.addIceCandidate(new RTCIceCandidate(candidate));
    } catch {
      // ignore stale ICE candidates
    }
  }, []);

  const toggleAudio = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const next = !audioEnabled;
    stream.getAudioTracks().forEach((t) => {
      t.enabled = next;
    });
    setAudioEnabled(next);
    socket?.emit('toggle-audio', { meetingId, enabled: next });
  }, [audioEnabled, meetingId, socket]);

  const toggleVideo = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const next = !videoEnabled;
    stream.getVideoTracks().forEach((t) => {
      t.enabled = next;
    });
    setVideoEnabled(next);
    socket?.emit('toggle-video', { meetingId, enabled: next });
  }, [meetingId, socket, videoEnabled]);

  const stopScreenShare = useCallback(async () => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
    }
    const cameraTrack = localStreamRef.current?.getVideoTracks()?.[0];
    if (peerRef.current && cameraTrack) {
      const sender = peerRef.current.getSenders().find((s) => s.track?.kind === 'video');
      if (sender) {
        await sender.replaceTrack(cameraTrack);
      }
    }
    setScreenSharing(false);
    socket?.emit('screen-share-stopped', { meetingId });
  }, [meetingId, socket]);

  const startScreenShare = useCallback(async () => {
    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });
      const screenTrack = displayStream.getVideoTracks()[0];
      screenStreamRef.current = displayStream;

      if (peerRef.current) {
        const sender = peerRef.current.getSenders().find((s) => s.track?.kind === 'video');
        if (sender) {
          await sender.replaceTrack(screenTrack);
        }
      }

      screenTrack.onended = () => {
        stopScreenShare();
      };

      setScreenSharing(true);
      socket?.emit('screen-share-started', { meetingId });
    } catch {
      toast.error('Screen sharing was cancelled or unavailable.');
    }
  }, [meetingId, socket, stopScreenShare]);

  const closePeer = useCallback(() => {
    if (peerRef.current) {
      peerRef.current.close();
      peerRef.current = null;
    }
    setRemoteStream(null);
    setConnectionState('closed');
  }, []);

  const cleanup = useCallback(() => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    closePeer();
    setLocalStream(null);
  }, [closePeer]);

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  return {
    localStream,
    remoteStream,
    audioEnabled,
    videoEnabled,
    screenSharing,
    connectionState,
    initMedia,
    setLocalStreamDirect: (stream) => {
      localStreamRef.current = stream;
      setLocalStream(stream);
    },
    setAudioEnabled,
    setVideoEnabled,
    createAndSendOffer,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
    toggleAudio,
    toggleVideo,
    startScreenShare,
    stopScreenShare,
    closePeer,
    cleanup,
  };
};
