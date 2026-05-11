export default function FormifyBackground({ children }) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#0F0F13]">
      {/* Blobs */}
      <div className="pointer-events-none absolute inset-0 z-0">
        {/* Top-left purple blob */}
        <div
          className="absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full opacity-30 blur-[120px]"
          style={{ background: "#7B61FF" }}
        />

        {/* Top-right indigo blob */}
        <div
          className="absolute -top-20 right-0 h-[400px] w-[400px] rounded-full opacity-20 blur-[100px]"
          style={{ background: "#4F46E5" }}
        />

        {/* Bottom-left teal blob */}
        <div
          className="absolute bottom-0 -left-20 h-[350px] w-[350px] rounded-full opacity-20 blur-[100px]"
          style={{ background: "#22D3A5" }}
        />

        {/* Center subtle pink blob */}
        <div
          className="absolute top-1/2 left-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-10 blur-[120px]"
          style={{ background: "#B06CFE" }}
        />

        {/* Bottom-right danger blob */}
        <div
          className="absolute -bottom-20 -right-20 h-[300px] w-[300px] rounded-full opacity-15 blur-[90px]"
          style={{ background: "#FF5F6D" }}
        />
      </div>

      {/* Noise texture overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "128px 128px",
        }}
      />

      {/* Subtle grid lines */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.04]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(123,97,255,0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(123,97,255,0.5) 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
        }}
      />

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
