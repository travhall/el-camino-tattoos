import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/icon";

type Variant = "primary" | "secondary" | "ghost" | "link";
type Size = "sm" | "md" | "lg";

// Styles live in src/styles/components.css (.button, .button--*).
const variants = {
  primary: "",
  secondary: "button--secondary",
  ghost: "button--ghost",
  link: "button--link",
} satisfies Record<Variant, string>;

const sizes = {
  sm: "button--sm",
  md: "",
  lg: "button--lg",
} satisfies Record<Size, string>;

type Options = {
  variant?: Variant;
  size?: Size;
  /** Optional line icon; it animates when the button is hovered or focused. */
  icon?: IconName;
  iconPosition?: "start" | "end";
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  iconOnly = false,
  className,
}: Pick<Options, "variant" | "size"> & {
  iconOnly?: boolean;
  className?: string;
} = {}) {
  return [
    "button",
    variants[variant],
    sizes[size],
    iconOnly && "button--icon",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * The label rolls over on hover and focus like the nav's (.button-roll in
 * components.css): a semibold copy rises in its place. The copy is hidden
 * from assistive tech, so the button's name is the label once. The link
 * variant doesn't roll; it underlines instead.
 */
function ButtonContent({
  variant = "primary",
  icon,
  iconPosition = "end",
  children,
}: Pick<Options, "variant" | "icon" | "iconPosition"> & {
  children?: React.ReactNode;
}) {
  const label =
    variant === "link" || children == null ? (
      children
    ) : (
      <span className="button-roll">
        <span className="button-roll__label">{children}</span>
        <span className="button-roll__copy" aria-hidden="true">
          {children}
        </span>
      </span>
    );
  if (!icon) return <>{label}</>;
  const glyph = <Icon name={icon} className="button__icon" />;
  return iconPosition === "start" ? (
    <>
      {glyph}
      {label}
    </>
  ) : (
    <>
      {label}
      {glyph}
    </>
  );
}

export function Button({
  variant,
  size,
  icon,
  iconPosition,
  className,
  type = "button",
  pending = false,
  children,
  ...props
}: Options &
  React.ComponentProps<"button"> & {
    /**
     * Busy but still focusable: use instead of `disabled` while work is in
     * flight. This only sets aria-busy/aria-disabled and the styling; it does
     * NOT block activation, so the caller must ignore activations while pending.
     */
    pending?: boolean;
  }) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      aria-busy={pending || undefined}
      aria-disabled={pending || undefined}
      {...props}
    >
      <ButtonContent variant={variant} icon={icon} iconPosition={iconPosition}>
        {children}
      </ButtonContent>
    </button>
  );
}

export function ButtonLink({
  variant,
  size,
  icon,
  iconPosition,
  className,
  children,
  ...props
}: Options & React.ComponentProps<typeof Link>) {
  return (
    <Link className={buttonClasses({ variant, size, className })} {...props}>
      <ButtonContent variant={variant} icon={icon} iconPosition={iconPosition}>
        {children}
      </ButtonContent>
    </Link>
  );
}

/**
 * Icon-only button: a square at the button's height (36, 44 or 48px) with the
 * icon centred, scaling with the size. `label` is required and becomes the
 * accessible name. No link variant: underlined text with no text makes no
 * sense.
 */
type IconOnlyOptions = {
  icon: IconName;
  label: string;
  variant?: Exclude<Variant, "link">;
  size?: Size;
};

export function IconButton({
  icon,
  label,
  variant,
  size,
  className,
  type = "button",
  pending = false,
  ...props
}: IconOnlyOptions &
  Omit<React.ComponentProps<"button">, "children" | "aria-label"> & {
    /** Same as Button's `pending`: busy but still focusable. */
    pending?: boolean;
  }) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, iconOnly: true, className })}
      aria-label={label}
      aria-busy={pending || undefined}
      aria-disabled={pending || undefined}
      {...props}
    >
      <Icon name={icon} className="button__icon" />
    </button>
  );
}

export function IconButtonLink({
  icon,
  label,
  variant,
  size,
  className,
  ...props
}: IconOnlyOptions &
  Omit<React.ComponentProps<typeof Link>, "children" | "aria-label">) {
  return (
    <Link
      className={buttonClasses({ variant, size, iconOnly: true, className })}
      aria-label={label}
      {...props}
    >
      <Icon name={icon} className="button__icon" />
    </Link>
  );
}
