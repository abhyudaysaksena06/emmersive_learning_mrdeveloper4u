export const formatDay = (time) =>
  new Date(time).toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })
