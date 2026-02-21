import { createClient } from "redis";

const client = createClient({
  url: ""
});

client.on("error", (error) => {
  console.log("Redis Client Error: ", error);
});

export { client };