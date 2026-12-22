import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import RevealOnScroll from '../components/common/RevealOnScroll';
import { ContactWaveSvg } from '../components/common/Illustrations';
import { contactService } from '../services/contactService';

export default function Contact() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const res = await contactService.sendMessage(data);
      toast.success(res.message || 'Message sent successfully!');
      reset();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f1f3f4] text-[#202124]">
      <Navbar />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <RevealOnScroll direction="left" className="md:col-span-5 text-center md:text-left space-y-4">
            <ContactWaveSvg />
            <h1 className="text-3xl font-normal text-[#202124] tracking-tight">Contact Us</h1>
            <p className="text-sm text-[#5f6368] leading-relaxed">
              Have a question, feature request, or feedback about TalkSync AI? Send us a message
              and we&apos;ll get back to you.
            </p>
          </RevealOnScroll>

          <RevealOnScroll direction="right" delay={100} className="md:col-span-7">
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="p-6 sm:p-8 rounded-2xl bg-white border border-[#dadce0] space-y-5"
            >
              <div>
                <label className="block text-sm font-medium text-[#3c4043] mb-1.5">Name</label>
                <input
                  type="text"
                  {...register('name', {
                    required: 'Name is required',
                    minLength: { value: 2, message: 'Minimum 2 characters' },
                  })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#dadce0] bg-white text-sm focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
                  placeholder="Your full name"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-[#d93025]">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3c4043] mb-1.5">Email</label>
                <input
                  type="email"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' },
                  })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#dadce0] bg-white text-sm focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
                  placeholder="you@example.com"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-[#d93025]">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3c4043] mb-1.5">Subject</label>
                <input
                  type="text"
                  {...register('subject', {
                    required: 'Subject is required',
                    minLength: { value: 3, message: 'Minimum 3 characters' },
                  })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#dadce0] bg-white text-sm focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
                  placeholder="How can we help?"
                />
                {errors.subject && (
                  <p className="mt-1 text-xs text-[#d93025]">{errors.subject.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3c4043] mb-1.5">Message</label>
                <textarea
                  rows={4}
                  {...register('message', {
                    required: 'Message is required',
                    minLength: { value: 10, message: 'Minimum 10 characters' },
                  })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#dadce0] bg-white text-sm focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
                  placeholder="Write your message here..."
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-[#d93025]">{errors.message.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-lg bg-[#1a73e8] text-white font-medium hover:bg-[#1557b0] disabled:opacity-60 transition-colors"
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </RevealOnScroll>
        </div>
      </main>
      <Footer />
    </div>
  );
}
