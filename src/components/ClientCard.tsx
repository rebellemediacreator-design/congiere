import Reveal from "./Reveal";

interface ClientCardProps {
  name: string;
  href: string;
  index: number;
}

const ClientCard = ({ name, href, index }: ClientCardProps) => (
  <Reveal delay={index * 0.08}>
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group block py-3 sm:py-4 border-b border-border/20 last:border-b-0"
    >
      <h3 className="font-display text-lg sm:text-xl md:text-[1.35rem] tracking-tight text-foreground/80 group-hover:text-foreground transition-colors duration-[1s]">
        <span className="font-script text-2xl sm:text-3xl mr-1 text-muted-foreground/65">
          {name.charAt(0)}
        </span>
        {name.slice(1)}
      </h3>
    </a>
  </Reveal>
);

export default ClientCard;
