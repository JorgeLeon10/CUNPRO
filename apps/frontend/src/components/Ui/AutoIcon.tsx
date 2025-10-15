import IconRegistry, { type IconName } from "./IconRegistry";
import { pickIcon, SAFE_BUSINESS_POOL, PLACEHOLDER_ICONS } from "./icon-pools";

type AutoIconProps = {
  /** Si llega `name`, se usa; si es placeholder (FaBolt/FaQuestion) o vacío, se elige del pool. */
  name?: IconName | string;
  seedKey?: string;
  pool?: IconName[];
  className?: string;
  size?: number | string;
  title?: string;
};

function isPlaceholder(name?: string): boolean {
  if (!name) return true;
  return PLACEHOLDER_ICONS.includes(name as IconName);
}

export default function AutoIcon({
  name,
  seedKey = "default",
  pool = SAFE_BUSINESS_POOL,
  className,
  size,
  title,
}: AutoIconProps) {
  const chosen: IconName = isPlaceholder(name)
    ? pickIcon(seedKey, pool)
    : (name as IconName);

  return <IconRegistry name={chosen} className={className} size={size} title={title} />;
}
