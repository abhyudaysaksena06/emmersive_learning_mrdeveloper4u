// The privacy, terms and refund pages. Have a lawyer read these before selling,
// and change UPDATED whenever the meaning changes.
// Each section is [heading, ...paragraphs]; a paragraph that is an array is a list.
import { business, plan, priceText } from '../../supabase/functions/_shared/plan.js'

const UPDATED = '26 December 2026'

export const missing = (text, what) => text || `[${what} not filled in yet]`
const seller = missing(business.sellerName, 'seller name')
const email = missing(business.email, 'support email')
const address = missing(business.address, 'postal address')

const contact = ['Contact and complaints',
  `Write to ${seller} at ${email}, or by post to ${address}. The same person handles complaints and privacy requests. We reply within 48 hours and settle complaints within one month.`]

export const policies = {
  privacy: {
    eyebrow: 'privacy',
    title: 'Privacy',
    updated: UPDATED,
    intro: `Immersive Learning is run by ${seller}. This page says what we keep about you, why, and how to have it removed.`,
    sections: [
      ['What stays in your browser',
        'Without an account, your progress and code stay in your browser. We never receive them. Clearing your browser data removes them.'],
      ['What we keep when you have an account', [
        'Your email address, and your password in a scrambled form we cannot read. If you sign in with GitHub or Google, the name, email address and picture they share with us.',
        'Your progress, quiz results and code drafts, so they follow you between devices.',
        'If you buy full access: your email address, the amount, the dates, and the order and payment numbers. Razorpay handles the payment itself, and we never see your card or bank details.',
        'If you ask the AI tutor for a hint: that you asked, and when.',
        'If you claim a certificate: the name you type, the track and the date. Anyone with the certificate link can see these.',
      ]],
      ['How we count visits',
        'We keep daily totals, such as how many times a lesson was opened or completed. They contain no names, accounts, device details or addresses, so they cannot be linked to you. We show no ads and do not sell or share data for advertising.'],
      ['Who else handles data', [
        'Supabase stores accounts, progress and purchases, in Mumbai, India.',
        'Vercel delivers the website.',
        'Razorpay takes payments, under its own privacy policy.',
        'Groq, a company in the United States, runs the AI that writes the tutor\'s hints. When you ask for one, we send it the task, your code, the check results and the console output. We do not send your name or email address, so leave personal details out of your code. Groq does not normally keep what we send, but may store it in the United States for up to 30 days, or longer if the law requires, to fix faults or look into misuse.',
        'Google Fonts and jsDelivr deliver fonts and code tools. Like any website you load from, they can see your IP address.',
      ]],
      ['How long we keep it',
        'We keep account data until you delete your account, which you can do at any time on the account page. That also removes your certificates and unlinks your name from past hint requests. We keep purchase records after that for as long as tax law requires.'],
      ['Your choices',
        'You can ask for a copy of your data, a correction, or its removal, and you can withdraw your consent by deleting your account. If we do not settle your complaint, you can take it to the Data Protection Board of India.'],
      ['Learners under 18',
        'If you are under 18, ask a parent or guardian to read this page and agree before you create an account.'],
      contact,
    ],
  },
  terms: {
    eyebrow: 'terms',
    title: 'Terms',
    updated: UPDATED,
    intro: `These terms are between you and ${seller}, who runs Immersive Learning. Using the site means you accept them.`,
    sections: [
      ['What you get',
        `Some tracks and the playground are free. Full access costs ${priceText}, paid once. It opens every track on the site, includes new lessons added to them, and lets you claim certificates. It does not renew and has no end date.`,
        'If we ever close the site, we will tell buyers by email at least 60 days before, so they have time to finish.'],
      ['Your account',
        'Full access is for one person. Do not share your account or publish the paid lessons. You may use the code you write, and the code examples in the lessons, in your own projects.'],
      ['Learners under 18',
        'If you are under 18, a parent or guardian must agree to these terms and make any payment for you.'],
      ['Certificates',
        'A certificate says that its holder passed the quiz in every lesson of a track. It is not a degree or an accredited qualification, and it does not promise a job. We can withdraw one that was obtained by cheating.'],
      ['Fair use',
        'Do not try to break into the site, disturb it for others, or get around payment. We can close an account that does. We will explain why, and you can reply.'],
      ['Our responsibility',
        'We work to keep the lessons correct and the site running, but we cannot promise that there will never be a mistake or an outage. Our liability is limited to the amount you paid. Nothing here takes away rights that the law gives you as a consumer.'],
      ['Changes and law',
        'If we change these terms in a way that affects buyers, we will tell them by email first. Indian law applies.'],
      contact,
    ],
  },
  refunds: {
    eyebrow: 'refunds and delivery',
    title: 'Refunds',
    updated: UPDATED,
    intro: `You can have all your money back within ${plan.refundDays} days of paying, for any reason.`,
    sections: [
      ['How to ask',
        `Write to ${email} from the email address of your account. You do not have to give a reason.`],
      ['When the money arrives',
        'We send the refund within 2 working days, to the card, account or UPI ID you paid with. Your bank then usually needs 5 to 7 working days. Full access ends when the refund is sent. Your progress stays.'],
      [`After ${plan.refundDays} days`,
        'We still refund you if you were charged twice, or if full access does not work and we cannot fix it.'],
      ['Cancelling', 'Full access is a single payment, so there is no subscription to cancel.'],
      ['Delivery',
        'Nothing is shipped. Full access opens in your account as soon as the payment is confirmed, usually within a minute. If it has not opened after an hour, write to us.'],
      contact,
    ],
  },
}
