import { CardProps } from '@/types';
import {
  motion,
  PanInfo,
  useMotionValue,
  useTransform,
} from 'framer-motion';
import { Clock, Users, ChevronDown, DollarSign } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

const Card = ({ data, active, index, totalCards, removeCard, isActiveCardDragging = false, onDragStateChange }: CardProps) => {
  const [exitX, setExitX] = useState(0);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  // Chevron rotation: rotates 360 degrees smoothly as card is swiped
  // Maps absolute swipe distance to 0-360 rotation, always returns to 0 (pointing down)
  const chevronRotate = useTransform(x, (latest) => {
    // Calculate absolute distance from center
    const distance = Math.abs(latest);
    // Map distance (0-200) to rotation (0-360)
    const rotation = (distance / 200) * 360;
    return rotation;
  });

  // Calculate stack position (0 is top, higher numbers are behind)
  const stackPosition = totalCards - 1 - index;
  
  // Show 3 cards at a time (active card + two behind)
  if (stackPosition > 2) {
    return null;
  }
  
  // Calculate scale and offset for stacking effect
  // Active card: full size, cards behind progressively smaller
  const scale = active ? 1 : Math.max(0.85, 1 - stackPosition * 0.03);
  // Cards behind are offset downward only (centered horizontally)
  const yOffset = active ? 0 : stackPosition * 18;
  // Proper z-index ordering - active card on top
  const zIndex = active ? 30 : 30 - stackPosition;
  // Cards behind should be quite visible and prominent (not faint)
  // Opacity increases as cards move up in the stack (become closer to active)
  const cardOpacity = active ? 1 : Math.max(0.8, 1 - stackPosition * 0.04);
  // Calculate width - last card (highest stackPosition) should be smaller
  const baseWidth = 350;
  const width = active ? baseWidth : Math.max(250, baseWidth - stackPosition * 20);
  // Calculate top margin: 20px for first, 30px for second, 40px for third
  const topMargin = stackPosition === 0 ? 20 : stackPosition === 1 ? 40 : 60;
  
  // Calculate background color with animation logic:
  // - Active card (stackPosition 0): always black
  // - Next card (stackPosition 1): start gray, transition to black when active card is being swiped
  // - Third card (stackPosition 2): dark grey
  const backgroundColor = stackPosition === 0 
    ? '#000000' 
    : stackPosition === 1 
      ? (isActiveCardDragging ? '#000000' : '#808080')
      : '#4F4F4F';

  const dragEnd = (
    e: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    // Reset dragging state when drag ends
    if (active && onDragStateChange) {
      onDragStateChange(false);
    }
    
    if (info.offset.x > 100) {
      setExitX(200);
      removeCard(data.id, 'right');
    } else if (info.offset.x < -100) {
      setExitX(-200);
      removeCard(data.id, 'left');
    }
  };

  return (
      <motion.div
        drag={active ? 'x' : false}
        dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
        dragElastic={0.2}
        className="card absolute flex items-center justify-center self-center"
        onDragStart={() => {
          if (active && onDragStateChange) {
            onDragStateChange(true);
          }
        }}
        onDragEnd={active ? dragEnd : undefined}
        initial={active ? false : { scale: scale * 0.9, opacity: 0, y: yOffset + 30, width: `${width}px` }}
        animate={{
          scale,
          y: yOffset,
          opacity: active ? 1 : cardOpacity,
          width: `${width}px`,
        }}
        style={{ 
          x: active ? x : 0, 
          rotate: active ? rotate : 0, 
          // Active card: always full opacity (1)
          // Non-active cards: opacity is controlled by animate prop (cardOpacity)
          opacity: active ? 1 : undefined,
          zIndex,
          marginTop: `${topMargin}px`,
        }}
        transition={{ 
          opacity: { 
            duration: 0.4, 
            ease: 'easeOut',
          },
          scale: {
            type: 'spring',
            stiffness: 300,
            damping: 30,
          },
          y: {
            type: 'spring',
            stiffness: 300,
            damping: 30,
          },
          width: {
            type: 'spring',
            stiffness: 300,
            damping: 30,
          }
        }}
        whileDrag={{ cursor: 'grabbing', scale: 1.02 }}
        exit={{ 
          x: exitX,
          opacity: 0,
          scale: 0.85,
          y: yOffset,
          transition: { 
            duration: 0.4, 
            ease: [0.4, 0, 0.2, 1],
            opacity: { duration: 0.3 }
          }
        }}
      >
          <motion.div 
            className="absolute m-auto w-[calc(100%-20px)] overflow-hidden rounded-[20px] border-2 border-[#9F9F9F80]"
            initial={{ backgroundColor: stackPosition === 1 ? '#808080' : stackPosition === 0 ? '#000000' : '#4F4F4F' }}
            animate={{ backgroundColor }}
            transition={{ 
              type: 'spring',
              stiffness: 250,
              damping: 28
            }}
          >
            {/* Image Section - Increased height */}
            <div className="relative h-[420px] w-full overflow-hidden rounded-t-[20px]">
              <Image
                src={data.src}
                fill
                alt=""
                style={{
                  objectFit: 'cover',
                }}
              />
              {/* Badge Overlay */}
              {data.badge && (
                <div className="absolute top-3 right-3 flex items-center gap-1.5 rounded-lg bg-gray-800/90 px-3 py-1.5 backdrop-blur-sm">
                  <span className="text-sm">{data.badge.icon}</span>
                  <span className="text-xs font-medium text-white">
                    {data.badge.text}
                  </span>
                </div>
              )}
            </div>

            {/* Content Section - Reduced padding, yellow text */}
            <motion.div 
              className="px-4 pb-3 pt-3 w-full min-w-0 rounded-b-[20px]" 
              initial={{ backgroundColor: stackPosition === 1 ? '#808080' : stackPosition === 0 ? '#000000' : '#4F4F4F' }}
              animate={{ backgroundColor }}
              transition={{ 
                type: 'spring',
                stiffness: 200,
                damping: 25
              }}
            >
              {/* Title */}
              <h2 className="mb-3 text-lg font-medium text-white break-words">
                {data.title}
              </h2>

              {/* Event Details */}
              <div className="space-y-2 text-white">
                {/* Price, Time, Guests in one row */}
                <div className="flex items-center gap-3 flex-wrap">
                  {/* Price */}
                  <div className="flex items-center gap-1.5">
                    <DollarSign size={14} className="text-white" />
                    <span className="text-sm font-normal text-yellow-400">
                      {data.price.toFixed(1)}
                    </span>
                  </div>

                  {/* Time */}
                  <div className="flex items-center gap-1.5">
                    <Clock size={14} className="text-white" />
                    <span className="text-sm font-normal text-yellow-400">{data.time}</span>
                  </div>

                  {/* Guests */}
                  <div className="flex items-center gap-1.5">
                    <Users size={14} className="text-white" />
                    <span className="text-sm font-normal">
                      <span className="text-yellow-400">{data.guests}</span> guests
                    </span>
                  </div>
                </div>

                {/* Location */}
                <div className="text-sm font-normal">{data.location}</div>

                {/* Start Time */}
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-normal">Starts in</span>
                  <Clock size={14} className="text-white" />
                  <span className="text-sm font-normal">{data.startsIn}</span>
                </div>
              </div>

              {/* Chevron Down Button - Bottom Right */}
              <div className="mt-4 flex justify-end">
                <button className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-700 text-white transition-colors hover:bg-gray-600">
                  <motion.div
                    style={{
                      rotate: active ? chevronRotate : 0,
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 300,
                      damping: 30,
                    }}
                  >
                    <ChevronDown size={20} className="text-white" />
                  </motion.div>
                </button>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
  );
};

export default Card;
