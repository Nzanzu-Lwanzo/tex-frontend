export const VITE_SERVER_URI = import.meta.env.VITE_SERVER_URI;
console.log(
  "The server origin is : ",
  typeof VITE_SERVER_URI === "undefined" ? "[ not found ]" : "[ there ]",
);
