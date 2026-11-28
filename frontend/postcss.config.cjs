module.exports = {
  plugins: [
    require('@csstools/postcss-global-data')({
      files: ['src/shared/styles/tokens/breakpoints.css']
    }),
    require('postcss-custom-media')()
  ]
};
