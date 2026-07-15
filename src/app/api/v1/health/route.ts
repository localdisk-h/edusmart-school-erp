import { API_VERSION, APP_NAME, APP_VERSION } from "@/constants/app";
import { apiSuccess } from "@/lib/api/response";

export const dynamic = "force-dynamic";

export function GET() {
  return apiSuccess(
    {
      service: APP_NAME,
      status: "ok",
      appVersion: APP_VERSION,
      apiVersion: API_VERSION,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
