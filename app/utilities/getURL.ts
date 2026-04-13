export const getClientSideURL = () => {
  return typeof window !== 'undefined' ? window.location.origin : ''
}