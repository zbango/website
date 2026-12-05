import { Background } from "@once-ui-system/core";

export function Atmosphere() {
  return (
    <div className="atmosphere" aria-hidden="true">
      <Background
        position="absolute"
        gradient={{
          display: true,
          x: "78%",
          y: "16%",
          width: "58%",
          height: "84%",
          colorStart: "#342654",
          colorEnd: "transparent",
          opacity: 70,
        }}
      />
      <Background
        position="absolute"
        dots={{ display: true, size: "16", color: "brand-on-background-weak", opacity: 20 }}
        mask={{ x: "83%", y: "17%", radius: "52vw" }}
      />
    </div>
  );
}
