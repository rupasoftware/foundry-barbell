export function isEmail(value) {
  return (
    typeof value === 'string' &&
    value.length <= 254 &&
    /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(value) &&
    value.split('@')[0].length <= 64
  )
}
