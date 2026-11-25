const path = require('path');

module.exports = {
  plugins: {
    tailwindcss: {
      config: path.join(__dirname, 'apps/admin/tailwind.config.cjs'),
    },
    autoprefixer: {},
  },
};
