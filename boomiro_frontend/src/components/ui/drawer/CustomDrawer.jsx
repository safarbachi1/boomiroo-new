'use client';
import { Button } from '@/components/ui/shadcn/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/shadcn/drawer';
import { ArrowDownIcon, CloseCircleIcon } from '@/icons';
import Icon from '../icon';
import { useState } from 'react';

export default function CustomDrawer({
  variant,
  title,
  description,
  children,
  footer,
  direction = 'bottom',
  showCloseButton = true,
  className,
  placeholder,
  triggerClassName,
  titleClassName,
  triggerOnClick,
  open,
  setOpen,
  icon,
  titleIcon,
}) {
  if (variant === 'profile.user')
    return (
      <Drawer
        open={open}
        onOpenChange={() => setOpen(prevState => !prevState)}
        direction={direction}
      >
        <DrawerTrigger asChild onClick={triggerOnClick} className={triggerClassName}>
          <p className="text-txt-500 w-full text-right text-[12px] sm:text-[14px] lg:text-[16px]">
            {placeholder}
          </p>
        </DrawerTrigger>
        <DrawerContent className={className} hasDrawerPicker={false}>
          {(title || description) && (
            <DrawerHeader className="mt-[8px] border-b border-[#F3F3F3]">
              <div className="flex-between">
                <div className="flex-center gap-[8px]">
                  {titleIcon}
                  {title && <DrawerTitle className={titleClassName}>{title}</DrawerTitle>}
                </div>
                {showCloseButton && (
                  <DrawerClose asChild>
                    <Button variant="outline" className="h-[20px] w-[20px] border-none">
                      <Icon name={CloseCircleIcon} className="icon-black" sm />
                    </Button>
                  </DrawerClose>
                )}
              </div>
            </DrawerHeader>
          )}

          <div className="h-[90%] flex-1 overflow-auto px-4 pb-4">{children}</div>

          {footer && <DrawerFooter>{footer}</DrawerFooter>}
        </DrawerContent>
      </Drawer>
    );

  return (
    <Drawer open={open} onOpenChange={() => setOpen(prevState => !prevState)} direction={direction}>
      <DrawerTrigger asChild className={triggerClassName}>
        <Button className="h-[32px] w-auto cursor-pointer items-center justify-between rounded-[32px] border border-[#C4D3E2] bg-white hover:bg-white lg:h-auto">
          {icon ? (
            <>{icon}</>
          ) : (
            <>
              <p className="text-txt-500 w-full text-right text-[12px] sm:text-[14px] md:text-[16px]">
                {placeholder}
              </p>
              <span className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>
                <Icon name={ArrowDownIcon} className="icon-10-16" />
              </span>
            </>
          )}
        </Button>
      </DrawerTrigger>
      <DrawerContent className={className}>
        {(title || description) && (
          <DrawerHeader>
            {title && <DrawerTitle className={titleClassName}>{title}</DrawerTitle>}
            {description && <DrawerDescription>{description}</DrawerDescription>}
          </DrawerHeader>
        )}

        <div className="h-[90%] flex-1 overflow-auto px-4 pb-4">{children}</div>

        {(footer || showCloseButton) && (
          <DrawerFooter>
            {footer}
            {showCloseButton && (
              <DrawerClose asChild>
                <Button
                  variant="outline"
                  className="absolute top-4 left-4 h-[20px] w-[20px] border-none"
                >
                  <Icon name={CloseCircleIcon} className="icon-black" sm />
                </Button>
              </DrawerClose>
            )}
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  );
}
