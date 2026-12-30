import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/shadcn/accordion';

function CustomAccordion({
  type = 'single',
  title,
  children,
  groupItems,
  triggerClassName,
  mainAccordionClassName,
  defaultOpen = false,
  hasCustomArrowButton = false,
}) {
  const calculatedDefaultValue = defaultOpen
    ? groupItems
      ? groupItems.map(item => item.id)
      : 'item-1'
    : undefined;

  const calculatedType = defaultOpen && groupItems ? 'multiple' : type;

  return (
    <Accordion
      type={calculatedType}
      defaultValue={calculatedDefaultValue}
      collapsible={!groupItems ? true : undefined}
    >
      {groupItems ? (
        groupItems.map((item, index) => (
          <AccordionItem key={index} value={item.id} className={`${mainAccordionClassName}`}>
            <AccordionTrigger
              className={`${triggerClassName} `}
              hasCustomArrowButton={hasCustomArrowButton}
            >
              {item.title}
            </AccordionTrigger>
            <AccordionContent>{item.content}</AccordionContent>
          </AccordionItem>
        ))
      ) : (
        <AccordionItem value="item-1">
          <AccordionTrigger className="w-full cursor-pointer rounded-[8px] bg-white p-[16px] data-[state=open]:rounded-b-none">
            <p className="w-full text-right text-[12px] font-[600] text-[#505050] sm:text-[14px]">
              {title}
            </p>
          </AccordionTrigger>
          <AccordionContent className="w-[100%] cursor-pointer border-t border-t-[#cecece] bg-white p-[16px] text-[14px] font-[400] text-[#717171]">
            {children}
          </AccordionContent>
        </AccordionItem>
      )}
    </Accordion>
  );
}

export default CustomAccordion;
