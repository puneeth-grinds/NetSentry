import {
  DeviceMobileIcon,
  HardDrivesIcon,
  LaptopIcon,
  LockKeyIcon,
  LockKeyOpenIcon,
  MinusCircleIcon,
  PlusCircleIcon,
  PrinterIcon,
  QuestionIcon,
  SecurityCameraIcon,
  TelevisionSimpleIcon,
} from '@phosphor-icons/react';
import RouterIcon from '../components/RouterIcon';

const DEVICE_ICONS = {
  router: RouterIcon,
  camera: SecurityCameraIcon,
  phone: DeviceMobileIcon,
  laptop: LaptopIcon,
  printer: PrinterIcon,
  tv: TelevisionSimpleIcon,
  server: HardDrivesIcon,
};

export const deviceIcon = (type) => DEVICE_ICONS[type] ?? QuestionIcon;

export const typeLabel = (type) => (type === 'tv' ? 'TV' : type);

export const CHANGES = {
  new_host: { label: 'New device', Icon: PlusCircleIcon },
  host_gone: { label: 'Device gone', Icon: MinusCircleIcon },
  port_opened: { label: 'Port opened', Icon: LockKeyOpenIcon },
  port_closed: { label: 'Port closed', Icon: LockKeyIcon },
};

export const changeInfo = (type) => CHANGES[type] ?? { label: type, Icon: QuestionIcon };
