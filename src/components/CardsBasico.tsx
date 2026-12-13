import type { LucideIcon } from "lucide-react";

type CardsBasicoProps = {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  onClick?: () => void;
};

const CardsBasico = ({
  title,
  value,
  icon: Icon,
  description,
  onClick,
}: CardsBasicoProps) => {
  const Wrapper = onClick ? "button" : "div";

  return (
    <Wrapper
      {...(onClick ? { type: "button", onClick } : {})}
      className={`flex w-full items-center justify-between gap-4 rounded-xl bg-white p-5 text-left shadow-sm ${
        onClick
          ? "transition hover:shadow-md focus:outline-none focus:ring-4 focus:ring-indigo-600/20"
          : ""
      }`}
    >
      <div className="min-w-0">
        <p className="text-sm text-gray-500">{title}</p>
        <p className="mt-1 text-3xl font-bold text-gray-900">{value}</p>
        {description && (
          <p className="mt-1 text-xs text-gray-400">{description}</p>
        )}
      </div>

      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
        <Icon size={24} />
      </span>
    </Wrapper>
  );
};

export default CardsBasico;