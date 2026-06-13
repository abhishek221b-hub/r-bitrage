import {
  siSpotify,
  siApplemusic,
  siNetflix,
  siYoutube,
  siAppletv,
  siPrimevideo,
  siOpenai,
  siClaude,
  siGooglegemini,
  siPerplexity,
  siGithubcopilot,
  siGoogledrive,
  siIcloud,
  siDropbox,
  siCanva,
  siAdobecreativecloud,
  siNotion,
  si1password,
  siX,
  siLinkedin,
  siCoursera,
  type SimpleIcon,
} from "simple-icons";

const ICONS: Record<string, SimpleIcon> = {
  spotify: siSpotify,
  applemusic: siApplemusic,
  netflix: siNetflix,
  youtube: siYoutube,
  appletv: siAppletv,
  primevideo: siPrimevideo,
  openai: siOpenai,
  claude: siClaude,
  googlegemini: siGooglegemini,
  perplexity: siPerplexity,
  githubcopilot: siGithubcopilot,
  googledrive: siGoogledrive,
  icloud: siIcloud,
  dropbox: siDropbox,
  canva: siCanva,
  adobecreativecloud: siAdobecreativecloud,
  notion: siNotion,
  "1password": si1password,
  x: siX,
  linkedin: siLinkedin,
  coursera: siCoursera,
};

interface BrandIconProps {
  slug: string;
  monogram: string;
  color: string;
  size?: number;
}

/** Brand logo from simple-icons, with a colored monogram chip fallback. */
export function BrandIcon({ slug, monogram, color, size = 40 }: BrandIconProps) {
  const icon = ICONS[slug];
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-xl border border-black/[0.06]"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, ${color}26, ${color}0d)`,
      }}
      aria-hidden="true"
    >
      {icon ? (
        <svg
          role="img"
          viewBox="0 0 24 24"
          width={size * 0.52}
          height={size * 0.52}
          fill={color}
        >
          <path d={icon.path} />
        </svg>
      ) : (
        <span
          className="font-display font-bold"
          style={{ color, fontSize: size * 0.38 }}
        >
          {monogram}
        </span>
      )}
    </div>
  );
}
