import type { Variants } from 'motion/react';
import { MOTION_DURATION, MOTION_EASE_OUT, MOTION_SPRING } from './motionTokens';

export function getRouteVariants(reduced: boolean): Variants {
  if (reduced) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.1 } },
      exit: { opacity: 0, transition: { duration: 0.08 } },
    };
  }
  return {
    initial: { opacity: 0, y: 8 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: MOTION_DURATION.route, ease: MOTION_EASE_OUT },
    },
    exit: {
      opacity: 0,
      y: -4,
      transition: { duration: 0.14, ease: MOTION_EASE_OUT },
    },
  };
}

export function getBackdropVariants(reduced: boolean): Variants {
  return {
    initial: { opacity: 0 },
    animate: {
      opacity: 1,
      transition: { duration: reduced ? 0.06 : MOTION_DURATION.small, ease: 'easeOut' },
    },
    exit: {
      opacity: 0,
      transition: { duration: reduced ? 0.05 : 0.15, ease: 'easeOut' },
    },
  };
}

export function getModalVariants(reduced: boolean): Variants {
  if (reduced) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.08 } },
      exit: { opacity: 0, transition: { duration: 0.06 } },
    };
  }
  return {
    initial: { opacity: 0, y: 12, scale: 0.97 },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: MOTION_DURATION.modal, ease: MOTION_EASE_OUT },
    },
    exit: {
      opacity: 0,
      y: 8,
      scale: 0.98,
      transition: { duration: 0.16, ease: MOTION_EASE_OUT },
    },
  };
}

export function getSheetVariants(reduced: boolean, direction: 'bottom' | 'right' = 'bottom'): Variants {
  if (reduced) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.08 } },
      exit: { opacity: 0, transition: { duration: 0.06 } },
    };
  }
  if (direction === 'right') {
    return {
      initial: { opacity: 0, x: 40 },
      animate: {
        opacity: 1,
        x: 0,
        transition: MOTION_SPRING.sheet,
      },
      exit: {
        opacity: 0,
        x: 32,
        transition: { duration: 0.18, ease: MOTION_EASE_OUT },
      },
    };
  }
  return {
    initial: { opacity: 0, y: 44 },
    animate: {
      opacity: 1,
      y: 0,
      transition: MOTION_SPRING.sheet,
    },
    exit: {
      opacity: 0,
      y: 48,
      transition: { duration: 0.18, ease: MOTION_EASE_OUT },
    },
  };
}

export function getDropdownVariants(reduced: boolean, placement: 'bottom' | 'top' = 'bottom'): Variants {
  if (reduced) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.06 } },
      exit: { opacity: 0, transition: { duration: 0.05 } },
    };
  }
  const offset = placement === 'top' ? 6 : -6;
  return {
    initial: { opacity: 0, y: offset, scale: 0.97 },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: MOTION_DURATION.small, ease: MOTION_EASE_OUT },
    },
    exit: {
      opacity: 0,
      y: offset,
      scale: 0.98,
      transition: { duration: 0.12, ease: MOTION_EASE_OUT },
    },
  };
}

export function getStepVariants(direction: number, reduced: boolean): Variants {
  if (reduced) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.08 } },
      exit: { opacity: 0, transition: { duration: 0.06 } },
    };
  }
  const shift = direction >= 0 ? 18 : -18;
  return {
    initial: { opacity: 0, x: shift },
    animate: {
      opacity: 1,
      x: 0,
      transition: { duration: MOTION_DURATION.wizard, ease: MOTION_EASE_OUT },
    },
    exit: {
      opacity: 0,
      x: -shift * 0.6,
      transition: { duration: 0.16, ease: MOTION_EASE_OUT },
    },
  };
}

export function getStaggerContainerVariants(reduced: boolean, staggerSec = 0.045): Variants {
  return {
    hidden: { opacity: reduced ? 1 : 0 },
    visible: {
      opacity: 1,
      transition: reduced
        ? { duration: 0.08 }
        : {
            staggerChildren: staggerSec,
            delayChildren: 0.03,
          },
    },
  };
}

export function getStaggerItemVariants(reduced: boolean): Variants {
  if (reduced) {
    return {
      hidden: { opacity: 1 },
      visible: { opacity: 1, transition: { duration: 0.08 } },
    };
  }
  return {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: MOTION_DURATION.modal, ease: MOTION_EASE_OUT },
    },
  };
}
