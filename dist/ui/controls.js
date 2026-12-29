export const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`
export const button = (action, label, cls = 'cta', extra = '') =>
  `<button class="${cls}" data-action="${action}" ${extra}>${label}</button>`
