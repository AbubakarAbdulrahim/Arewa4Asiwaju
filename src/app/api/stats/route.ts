import "server-only";

import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { logger } from "@/lib/logger";

export type PublicLiveStatistics = {
  success: true;
  data: {
    totalMembers: number;
    northernStates: 19;
    fct: 1;
    wardChapters: 419;
  };
};

export async function GET() {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase.rpc("get_public_live_statistics");

    if (error) {
      logger.error("public.live_statistics_query_failed", { code: error.code });
      return NextResponse.json(
        { success: false, error: "Live statistics are temporarily unavailable." },
        {
          status: 503,
          headers: { "Cache-Control": "no-store, private" },
        },
      );
    }

    const totalMembers =
      typeof data === "object" && data !== null
        ? Number((data as { total_members?: unknown }).total_members)
        : Number.NaN;

    if (!Number.isSafeInteger(totalMembers) || totalMembers < 0) {
      logger.error("public.live_statistics_response_invalid");
      return NextResponse.json(
        { success: false, error: "Live statistics are temporarily unavailable." },
        {
          status: 503,
          headers: { "Cache-Control": "no-store, private" },
        },
      );
    }

    const response: PublicLiveStatistics = {
      success: true,
      data: {
        totalMembers,
        northernStates: 19,
        fct: 1,
        wardChapters: 419,
      },
    };

    return NextResponse.json(response, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  } catch (error) {
    logger.error("public.live_statistics_request_failed", {
      error_type: error instanceof Error ? error.name : "unknown",
    });
    return NextResponse.json(
      { success: false, error: "Live statistics are temporarily unavailable." },
      {
        status: 503,
        headers: { "Cache-Control": "no-store, private" },
      },
    );
  }
}
