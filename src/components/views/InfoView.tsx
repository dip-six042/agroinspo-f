import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { PHOTO_CREDITS } from '../../data/photos';
import { Button, WRAP } from '../ui';

/*
 * Plain-language pages. Every rule here describes what the platform does today (see README and backend/src/config.js);
 * if a fee, refund window or hold period changes there, change it here too.
 * The owner should have a lawyer check Terms, Privacy and Refunds before real payments are switched on.
 */
type Page = { title: string; intro: string; updated?: boolean; sections: [string, string[]][] };

const PAGES: Record<string, Page> = {
  about: {
    title: 'About Agro Inspo',
    intro: 'One place for farmers, experts, farm businesses and people who are learning to ask, hire, sell and meet.',
    sections: [
      ['What you can do here', ['Ask questions and share what works in the community.', 'Book an expert for a video or audio call.', 'Find farm jobs, or hire workers.', 'Join live talks and watch them again.', 'Meet suppliers and buy practical books.']],
      ['What our checks mean', ['A “credentials checked” badge says what we looked at and when. It is not a licence and it does not promise a result.', 'Only businesses we have checked are listed under Suppliers. That does not certify their products.']],
      ['How we make money', ['We keep 10% of paid consultations, event tickets, books and event sponsorships. Employers pay a fee to list a job, and businesses pay for adverts. Adverts are always labelled “Sponsored”.']],
      ['Photos', [`Farm photos are from Unsplash, by ${PHOTO_CREDITS.join(', ')}. The people in them are not Agro Inspo members and do not endorse us.`]]
    ]
  },
  help: {
    title: 'Help',
    intro: 'Quick answers. If yours isn’t here, send us a message.',
    sections: [
      ['I didn’t get my confirmation email', ['Look in your spam folder first. Then log in and tap “Resend link” on your home page. The link works for 48 hours.']],
      ['I forgot my password', ['On the log in page, tap “Forgot your password?” and type your email. The link we send works for 1 hour.']],
      ['How do I book an expert?', ['Open Experts, pick a person, choose a service and a free time, then pay. The price is shown first. The call room opens 10 minutes before the start.']],
      ['How do I cancel a booking?', ['Open Consultations, choose the booking and tap cancel. It is free up to 24 hours before the start.']],
      ['Do I pay to apply for a job?', ['No, never. If anyone asks you for money to apply, don’t pay. Report the job.']],
      ['When do I get paid?', ['Money from a consultation is held for 3 days after the call, and money from a book for 7 days after the sale. After that you can ask for a payout to your bank account.']]
    ]
  },
  terms: {
    title: 'Terms of Use',
    intro: 'The rules for using Agro Inspo, in plain words.',
    updated: true,
    sections: [
      ['Your account', ['Give your real name and an email you can open. Keep your password private. You are responsible for what is done with your account.', 'We may pause an account that breaks these rules. You can appeal in Settings.']],
      ['Experts and advice', ['Experts are independent. They set their own prices and are responsible for the advice they give. Advice does not guarantee a harvest, a cure or a profit.', 'For an emergency with people or animals, contact a local doctor or vet.']],
      ['Payments', ['You see the full price before you pay. We keep 10% of consultations, event tickets, books and event sponsorships. See the Refunds page for when you get money back.']],
      ['Jobs', ['Employers pay to list a job. Applying is always free, and asking applicants for money is not allowed. We review listings, but the employer is responsible for the job.']],
      ['What you post', ['You keep ownership of what you post, and you let us show it on Agro Inspo. Only post words, photos and books you have the right to share. We may remove content that breaks the Community Guidelines.']],
      ['Farm opportunities', ['The opportunities page is a waiting list only. We do not take investment money, and nothing there is financial advice.']]
    ]
  },
  privacy: {
    title: 'Privacy Policy',
    intro: 'What we keep about you, why, and what you control.',
    updated: true,
    sections: [
      ['What we keep', ['Your name, email, role, place, interests and anything you add to your profile.', 'What you do here: posts, messages, bookings, job applications, payments and support requests.', 'Files you upload, such as a CV, a photo or business papers.', 'Your password is stored scrambled, so we can’t read it.']],
      ['Why we keep it', ['To run your account, connect you with the people you choose, take and refund payments, send you service emails, and stop fraud and abuse.']],
      ['Who sees it', ['Other members see your public profile and posts. You can limit this in Settings.', 'An employer sees your name, email, career profile and CV only when you apply to their job.', 'An expert sees what you write when you book them.', 'Companies that help us run the service, such as our hosting, email and payment providers, handle only what they need. We do not sell your information.']],
      ['Cookies', ['We use one cookie to keep you logged in. We also remember on your device if you like prices in naira or dollars.']],
      ['Your choices', ['You can change your details, privacy and emails in Settings. To get a copy of your information, or to have your account deleted, ask us through Help & support.']]
    ]
  },
  refunds: {
    title: 'Refunds',
    intro: 'When you get your money back.',
    updated: true,
    sections: [
      ['Consultations', ['Cancel 24 hours or more before the start: full refund.', 'Cancel later than that: no refund, unless the session was moved to a new time. Then you still get a full refund.', 'The expert cancels or never joins: full refund.', 'If something went wrong in the call, report a problem within 3 days and we will look into it.']],
      ['Event tickets', ['If the host cancels the event, you get a full refund.']],
      ['Books', ['Ask within 7 days of buying and tell us why. If we refund you, the book leaves your library.']],
      ['Adverts', ['Full refund if we reject the advert, or if you cancel before its start date. No refund after it has started.']],
      ['Event sponsorship', ['Full refund if the event is cancelled, or if you cancel at least 72 hours before it starts.']],
      ['How to ask', ['Log in and open Help & support. Choose “Refund request” and tell us which payment it is.']]
    ]
  },
  guidelines: {
    title: 'Community Guidelines',
    intro: 'How we keep this a good place to ask and learn.',
    updated: true,
    sections: [
      ['Do', ['Share what you have seen on your own farm, and say when you are not sure.', 'Name your source when you repeat a fact or a dose.', 'Be kind to beginners.']],
      ['Don’t', ['Ask anyone to pay to apply for a job.', 'Promise guaranteed harvests, cures or profits.', 'Post insults, hate, threats, or another person’s private details.', 'Post photos or books that are not yours to share.']],
      ['If you see a problem', ['Use “Report” on the post, comment, job or advert. Reports are private. You can also mute or block a person.', 'If we remove something of yours and you disagree, you can appeal in Settings.']]
    ]
  }
};

export const INFO_PAGES = Object.keys(PAGES);

export const InfoView: React.FC<{ page?: string; onNavigate: (v: string) => void }> = ({ page = 'about', onNavigate }) => {
  const { user } = useAuth();
  const p = PAGES[page] ?? PAGES.about;
  return (
    <div className={`${WRAP} py-8 md:py-12`}>
      <article className="max-w-[720px] mx-auto">
        <h1 className="font-display text-[34px] md:text-[46px] leading-[1.08] tracking-[-0.03em]">{p.title}</h1>
        <p className="mt-3 text-[18px] leading-normal text-slate-500">{p.intro}</p>
        {p.updated && <p className="mt-2 text-[14px] text-slate-500">Last updated 28 December 2026</p>}
        {p.sections.map(([title, lines]) => (
          <section key={title} className="mt-8">
            <h2 className="font-display text-[22px] tracking-[-0.02em]">{title}</h2>
            {lines.length > 1
              ? <ul className="mt-2.5 space-y-2 text-[17px] leading-relaxed list-disc pl-5 marker:text-emerald-500">{lines.map((l) => <li key={l}>{l}</li>)}</ul>
              : <p className="mt-2.5 text-[17px] leading-relaxed">{lines[0]}</p>}
          </section>
        ))}
        <div className="mt-10 rounded-3xl bg-mist p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-[17px] font-semibold">Still need help?</p>
          <Button variant="lime" onClick={() => onNavigate(user ? 'support' : 'auth:login')}>{user ? 'Message support' : 'Log in to message us'}</Button>
        </div>
      </article>
    </div>
  );
};
