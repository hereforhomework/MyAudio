import { ListBox, Select } from '@heroui/react';

// options: [[id, text], ...]
export default function Picker({ label, value, onChange, options, className = '' }) {
  return (
    <Select aria-label={label} value={value} onChange={onChange} className={`picker ${className}`}>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {options.map(([id, text]) => <ListBox.Item key={id} id={id} textValue={text}>{text}</ListBox.Item>)}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}
