import { NorthernMap } from "./NorthernMap";

export function RegionalReach() {
  return (
    <section
      className="border-y border-line bg-surface py-12 sm:py-16"
      aria-labelledby="regional-reach-heading"
    >
      <div className="site-container">
        <div className="max-w-2xl border-b border-line pb-8">
          <p className="eyebrow">Regional reach</p>
          <h2 id="regional-reach-heading" className="section-title mt-2">
            Find your place in the movement
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Explore local chapters across the North-West, North-East, and North-Central zones. Tap
            or click any state on the map to find your campus coordinator and join the movement.
          </p>
        </div>

        {/* Interactive SVG Map with Inspection Panel */}
        <div className="mt-8 sm:mt-10">
          <NorthernMap />
        </div>
      </div>
    </section>
  );
}
