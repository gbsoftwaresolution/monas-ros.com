/* /.lintstagedrc.cjs */

module.exports = {
  '*.{js,jsx,ts,tsx,mjs,cjs,json,css,scss,md,yml,yaml}': ['prettier --write'],
  '*.{ts,tsx,js,jsx,mjs,cjs}': ['eslint --max-warnings=0 --no-error-on-unmatched-pattern'],
};
