module.exports = function (eleventyConfig) {
  // Copy these to the build output unchanged
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/fonts");
  eleventyConfig.addPassthroughCopy("src/images");
  eleventyConfig.addPassthroughCopy("src/media");

  return {
    dir: {
      input: "src",
      output: "_site"
    }
  };
};