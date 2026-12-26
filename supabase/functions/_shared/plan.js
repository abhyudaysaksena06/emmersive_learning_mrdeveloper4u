// What is for sale and who sells it. The site and the payment functions both
// read this file, so after a change deploy both (see "Selling" in the README).
export const plan = {
  onSale: false, // while false every track is open to everyone and nobody can pay
  name: 'Full access',
  pricePaise: 99900, // one payment, access for good
  freeTracks: ['git'],
  refundDays: 7,
}

// Shown on the support, terms, privacy and refund pages.
export const business = {
  sellerName: '', // legal name of the person or company taking the money
  email: '',
  address: '',
}

export const businessReady = Object.values(business).every(Boolean)

export const isPaidTrack = (courseId) => plan.onSale && !plan.freeTracks.includes(courseId)

export const priceText = `₹${(plan.pricePaise / 100).toLocaleString('en-IN')}`
