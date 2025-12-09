import { FC } from "react";

interface LogoProps {
  variant?: "full" | "icon" | "text";
  size?: "sm" | "md" | "lg";
  className?: string;
  lightImageSrc?: string;
  darkImageSrc?: string;
  useImage?: boolean;
  theme?: "light" | "dark"; // 👈 NEW: force specific theme
}

const Logo: FC<LogoProps> = ({
  variant = "full",
  size = "md",
  className = "",
  lightImageSrc = "/images/Logo_Dark.png",
  darkImageSrc = "/images/Logo_Light.png",
  useImage = false,
  theme = "light" // 👈 default is light
}) => {
  const sizes = {
    sm: {
      icon: "h-8 w-8 text-base",
      text: "text-lg",
      image: { width: 124, height: 25 }
    },
    md: {
      icon: "h-10 w-10 text-lg",
      text: "text-xl",
      image: { width: 186, height: 37 }
    },
    lg: {
      icon: "h-12 w-12 text-xl",
      text: "text-2xl",
      image: { width: 248, height: 50 }
    }
  } as const;

  const currentSize = sizes[size];

  // Fixed theme image
  const chosenSrc = theme === "light" ? lightImageSrc : darkImageSrc;

  // Image-based logo
  if (useImage) {
    if (variant === "icon") {
      return (
        <img
          className={`object-contain ${className}`}
          src={chosenSrc}
          alt="NeuraLearn Logo"
          width={currentSize.image.width}
          height={currentSize.image.height}
          style={{ maxHeight: currentSize.image.height }}
        />
      );
    }

    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <img
          className="object-contain"
          src={chosenSrc}
          alt="NeuraLearn Logo"
          width={currentSize.image.width}
          height={currentSize.image.height}
          style={{ maxHeight: currentSize.image.height }}
        />
      </div>
    );
  }

  // Text-based fallback logo
  const IconComponent: FC = () => (
    <div
      className={`
        ${currentSize.icon}
        flex items-center justify-center rounded-lg
        bg-brand-600 text-white font-bold shadow-lg
      `}
    >
      <span className={currentSize.icon.split(" ")[2]}>V</span>
    </div>
  );

  const TextComponent: FC = () => (
    <span className={`${currentSize.text} font-bold text-gray-900`}>
      NeuraLearn
    </span>
  );

  if (variant === "icon") {
    return (
      <div className={className}>
        <IconComponent />
      </div>
    );
  }

  if (variant === "text") {
    return (
      <div className={className}>
        <TextComponent />
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <IconComponent />
      <TextComponent />
    </div>
  );
};

export default Logo;
