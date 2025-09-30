import 'dotenv/config';

export default {
  expo: {
    name: "smartkiosk",
    slug: "smartkiosk",
    version: "1.0.0",
    extra: {
      HUGGINGFACE_API_TOKEN : process.env.HUGGINGFACE_API_TOKEN,
    },
  },
};
