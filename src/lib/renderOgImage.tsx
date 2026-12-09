import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = {
  width: 1200,
  height: 630,
};

export const OG_ALT =
  "Richards Dakarapu — Full-Stack Developer & Creative Engineer hanging ID badge card";

async function loadPortraitDataUrl(): Promise<string | null> {
  try {
    const file = await readFile(
      join(process.cwd(), "public", "images", "richards-profile.jpg")
    );
    return `data:image/jpeg;base64,${file.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function renderPortfolioOgImage() {
  const portraitSrc = await loadPortraitDataUrl();

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "#F5F0E8",
          padding: "48px 64px",
          position: "relative",
          fontFamily: "sans-serif",
        }}
      >
        {/* Subtle Editorial Outer Frame */}
        <div
          style={{
            position: "absolute",
            top: "20px",
            left: "20px",
            right: "20px",
            bottom: "20px",
            border: "1px solid #DDD4C8",
            borderRadius: "24px",
            display: "flex",
          }}
        />

        {/* Soft Burgundy Corner Glow */}
        <div
          style={{
            position: "absolute",
            top: "-120px",
            right: "-80px",
            width: "480px",
            height: "480px",
            borderRadius: "9999px",
            background:
              "radial-gradient(circle, rgba(114,47,66,0.16) 0%, rgba(245,240,232,0) 70%)",
            display: "flex",
          }}
        />

        {/* LEFT COLUMN: Editorial Name, Title & Stack */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "670px",
            height: "510px",
            paddingTop: "12px",
            paddingBottom: "12px",
          }}
        >
          {/* Top Location Pill */}
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "10px 20px",
                borderRadius: "9999px",
                backgroundColor: "#FFFCF7",
                border: "1px solid #DDD4C8",
                fontSize: "15px",
                letterSpacing: "0.08em",
                color: "#29251F",
                fontWeight: 600,
              }}
            >
              <div
                style={{
                  width: "10px",
                  height: "10px",
                  borderRadius: "9999px",
                  backgroundColor: "#722F42",
                  display: "flex",
                }}
              />
              <span>HYDERABAD, INDIA · PORTFOLIO 2026</span>
            </div>
          </div>

          {/* Center Display Name & Role */}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                lineHeight: 1.02,
                letterSpacing: "-0.03em",
              }}
            >
              <span
                style={{
                  fontSize: "76px",
                  fontWeight: 700,
                  color: "#722F42",
                }}
              >
                Richards
              </span>
              <span
                style={{
                  fontSize: "76px",
                  fontWeight: 700,
                  color: "#29251F",
                }}
              >
                Dakarapu
              </span>
            </div>

            <div
              style={{
                fontSize: "27px",
                fontWeight: 600,
                color: "#29251F",
                marginTop: "4px",
              }}
            >
              Full-Stack Developer &amp; Creative Engineer
            </div>

            <div
              style={{
                fontSize: "20px",
                color: "#564E46",
                lineHeight: 1.45,
                maxWidth: "590px",
              }}
            >
              Websites, full-stack apps &amp; interactive 3D for brands and founders.
            </div>
          </div>

          {/* Bottom Strip */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: "1px solid #DDD4C8",
              paddingTop: "18px",
              fontSize: "16px",
              color: "#564E46",
              letterSpacing: "0.04em",
            }}
          >
            <span style={{ color: "#29251F", fontWeight: 600 }}>
              Next.js · Three.js · PostgreSQL
            </span>
            <span style={{ color: "#722F42", fontWeight: 700 }}>
              richardsdakarapu.com
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN: Hanging ID Badge Card */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            width: "350px",
            height: "570px",
            marginTop: "-30px",
          }}
        >
          {/* Lanyard Strap */}
          <div
            style={{
              width: "22px",
              height: "58px",
              background: "linear-gradient(180deg, #51202F 0%, #29251F 55%, #51202F 100%)",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: "2px",
                height: "100%",
                backgroundColor: "#722F42",
                display: "flex",
              }}
            />
          </div>

          {/* Metal Clip */}
          <div
            style={{
              width: "24px",
              height: "20px",
              borderRadius: "6px",
              backgroundColor: "#A8A29E",
              border: "2px solid #78716C",
              marginTop: "-4px",
              marginBottom: "-8px",
              display: "flex",
            }}
          />

          {/* Ivory Badge Card */}
          <div
            style={{
              width: "320px",
              height: "476px",
              backgroundColor: "#FFFCF7",
              border: "1.5px solid #DDD4C8",
              borderRadius: "24px",
              padding: "18px 20px 20px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxShadow: "0 24px 55px rgba(41, 37, 31, 0.16)",
            }}
          >
            {/* Slot Cutout */}
            <div
              style={{
                width: "52px",
                height: "8px",
                borderRadius: "9999px",
                backgroundColor: "#EAE2D6",
                border: "1px solid #DDD4C8",
                alignSelf: "center",
                display: "flex",
              }}
            />

            {/* Badge Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                borderBottom: "1px solid #DDD4C8",
                paddingBottom: "10px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div
                  style={{
                    width: "26px",
                    height: "26px",
                    borderRadius: "9999px",
                    backgroundColor: "#722F42",
                    color: "#FFFCF7",
                    fontSize: "12px",
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  RD
                </div>
                <span
                  style={{
                    fontSize: "13px",
                    fontWeight: 700,
                    color: "#29251F",
                    letterSpacing: "0.04em",
                  }}
                >
                  RICHARDS DAKARAPU
                </span>
              </div>
              <span
                style={{
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#722F42",
                }}
              >
                2026
              </span>
            </div>

            {/* Authentic Portrait Frame */}
            <div
              style={{
                width: "100%",
                height: "235px",
                borderRadius: "14px",
                overflow: "hidden",
                border: "1px solid #DDD4C8",
                backgroundColor: "#EAE2D6",
                position: "relative",
                display: "flex",
              }}
            >
              {portraitSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={portraitSrc}
                  alt="Richards Dakarapu"
                  width={280}
                  height={235}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "50% 18%",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "48px",
                    fontWeight: 700,
                    color: "#722F42",
                  }}
                >
                  RD
                </div>
              )}

              {/* Corner City Tag */}
              <div
                style={{
                  position: "absolute",
                  bottom: "10px",
                  right: "10px",
                  padding: "4px 10px",
                  borderRadius: "4px",
                  backgroundColor: "#51202F",
                  color: "#FFFCF7",
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  display: "flex",
                }}
              >
                HYDERABAD
              </div>
            </div>

            {/* Badge Identity Text */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "4px",
              }}
            >
              <span
                style={{
                  fontSize: "20px",
                  fontWeight: 700,
                  color: "#29251F",
                  letterSpacing: "0.02em",
                }}
              >
                RICHARDS DAKARAPU
              </span>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#722F42",
                  letterSpacing: "0.08em",
                }}
              >
                FULL-STACK DEVELOPER
              </span>
            </div>

            {/* Badge Footer */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                borderTop: "1px solid #DDD4C8",
                paddingTop: "10px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "5px 12px",
                  borderRadius: "9999px",
                  backgroundColor: "#EAE2D6",
                  fontSize: "12px",
                  color: "#29251F",
                  fontWeight: 600,
                }}
              >
                <div
                  style={{
                    width: "7px",
                    height: "7px",
                    borderRadius: "9999px",
                    backgroundColor: "#722F42",
                    display: "flex",
                  }}
                />
                <span>Available</span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "5px 12px",
                  borderRadius: "9999px",
                  backgroundColor: "#722F42",
                  color: "#FFFCF7",
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                }}
              >
                CREATIVE ENGINEER
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
    }
  );
}
