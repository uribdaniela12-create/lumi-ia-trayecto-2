import { createServerFn } from "@tanstack/react-start";
import { ChatSchema } from "./lumi";

export const askLumi = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => ChatSchema.parse(input))
  .handler(async ({ data }) => {
    const { completeLumi } = await import("./lumi.server");
    return completeLumi(data);
  });
