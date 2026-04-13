export { Media } from '../adapters'
export default ({ resource, ...props }: any) => { const { Media } = require('../adapters'); return <Media resource={resource} {...props} /> }