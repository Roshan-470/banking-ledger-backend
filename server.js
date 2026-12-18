const app = require("./src/app.js");

const connectdb = require("./src/config/db");

connectdb();
app.listen(3000, () => {
  console.log("app is lisytening on port 3000");
});
