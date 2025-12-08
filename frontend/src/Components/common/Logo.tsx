import { useState, useEffect, type FC } from 'react';

interface LogoProps {
  variant?: 'full' | 'icon' | 'text';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  lightImageSrc?: string;
  darkImageSrc?: string;
  useImage?: boolean;
}

const Logo: FC<LogoProps> = ({
  variant = 'full',
  size = 'md',
  className = '',
  lightImageSrc = '/images/Logo_Dark.png',
  darkImageSrc = '/images/Logo_Light.png',
  useImage = false
}) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const sizes = {
    sm: {
      icon: 'h-8 w-8 text-base',
      text: 'text-lg',
      image: { width: 124, height: 25 }
    },
    md: {
      icon: 'h-10 w-10 text-lg',
      text: 'text-xl',
      image: { width: 186, height: 37 }
    },
    lg: {
      icon: 'h-12 w-12 text-xl',
      text: 'text-2xl',
      image: { width: 248, height: 50 }
    }
  } as const;

  const currentSize = sizes[size];

  if (!mounted) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div
          className={`${currentSize.icon} rounded-lg bg-gray-200 dark:bg-gray-700 animate-pulse`}
        ></div>
        {variant !== 'icon' && (
          <div className="h-6 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
        )}
      </div>
    );
  }

  // Image-based logo
  if (useImage) {
    if (variant === 'icon') {
      return (
        <div className={`relative ${className}`}>
          <img
            className="dark:hidden object-contain"
            src={lightImageSrc}
            alt="NeuraLearn Logo"
            width={currentSize.image.width}
            height={currentSize.image.height}
            style={{ maxHeight: currentSize.image.height }}
          />
          <img
            className="hidden dark:block object-contain"
            src={darkImageSrc}
            alt="NeuraLearn Logo"
            width={currentSize.image.width}
            height={currentSize.image.height}
            style={{ maxHeight: currentSize.image.height }}
          />
        </div>
      );
    }

    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <img
          className="dark:hidden object-contain"
          src={lightImageSrc}
          alt="NeuraLearn Logo"
          width={currentSize.image.width}
          height={currentSize.image.height}
          style={{ maxHeight: currentSize.image.height }}
        />
        <img
          className="hidden dark:block object-contain"
          src={darkImageSrc}
          alt="NeuraLearn Logo"
          width={currentSize.image.width}
          height={currentSize.image.height}
          style={{ maxHeight: currentSize.image.height }}
        />
      </div>
    );
  }

  // Text-based logo
  const IconComponent: FC = () => (
    <div
      className={`
        ${currentSize.icon}
        flex items-center justify-center rounded-lg
        bg-gradient-to-br from-brand-500 to-brand-600
        text-white font-bold shadow-lg
        transform transition-transform hover:scale-105
      `}
    >
      <span className={currentSize.icon.split(' ')[2]}>V</span>
    </div>
  );

  const TextComponent: FC = () => (
    <span className={`${currentSize.text} font-bold text-gray-900 dark:text-white`}>
      NeuraLearn
    </span>
  );

  if (variant === 'icon') {
    return (
      <div className={className}>
        <IconComponent />
      </div>
    );
  }

  if (variant === 'text') {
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
