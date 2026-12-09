import type { ReactElement, ReactNode } from 'react';

import {
  AccordionDemo,
  AccordionExpandLeft,
  AccordionLarge,
  AccordionLargeExpandLeft,
  AccordionWithoutTrailing,
  accordion,
  examples as accordionExamples,
} from '@/app/demo/[name]/ui/accordion';
// New format imports - all components migrated to new format
import {
  AlertDemo,
  AlertLongLayout,
  AlertLongWithButtons,
  AlertVariants,
  AlertWithButtons,
  AlertWithoutIcon,
  alert,
  examples as alertExamples,
} from '@/app/demo/[name]/ui/alert';
import {
  AspectRatioDemo,
  AspectRatioLandscapeRatios,
  AspectRatioPortraitRatios,
  aspectRatio,
  examples as aspectRatioExamples,
} from '@/app/demo/[name]/ui/aspect-ratio';
import {
  AvatarCheckboxList,
  AvatarDemo,
  AvatarDisabled,
  AvatarFallbacks,
  AvatarGroupStacked,
  AvatarPickerMultiple,
  AvatarPickerSingle,
  AvatarRadioList,
  AvatarSizes,
  AvatarWithCount,
  AvatarWithStatus,
  AvatarWithTooltip,
  avatar,
  examples as avatarExamples,
} from '@/app/demo/[name]/ui/avatar';
import {
  BadgeDemo,
  BadgeDotLabel,
  BadgeIconLabel,
  BadgeLabelOnly,
  BadgeNumericSection,
  BadgeStatusSection,
  badge,
  examples as badgeExamples,
} from '@/app/demo/[name]/ui/badge';
import {
  ButtonDemo,
  ButtonDisabled,
  ButtonDropdown,
  ButtonIconOnly,
  ButtonIconRounded,
  ButtonLoading,
  ButtonRadiusMode,
  ButtonSizes,
  ButtonVariants,
  ButtonWithIcons,
  button,
  examples as buttonExamples,
} from '@/app/demo/[name]/ui/button';
import {
  ButtonGroupConfigs,
  ButtonGroupDemo,
  ButtonGroupSizes,
  ButtonGroupSplit,
  buttonGroup,
  examples as buttonGroupExamples,
} from '@/app/demo/[name]/ui/button-group';
import {
  CalendarDemo,
  CalendarDisabledDays,
  CalendarPreSelected,
  CalendarRange,
  CalendarSizes,
  calendar,
  examples as calendarExamples,
} from '@/app/demo/[name]/ui/calendar';
import {
  CardContrast,
  CardDemo,
  CardOverride,
  CardSize,
  CardWithImage,
  CardWithImageAndData,
  card,
  examples as cardExamples,
} from '@/app/demo/[name]/ui/card';
import {
  CheckboxDemo,
  CheckboxGroupItem,
  CheckboxHorizontal,
  CheckboxItemGroup,
  CheckboxItemGroupSection,
  CheckboxItemSizes,
  checkbox,
  examples as checkboxExamples,
} from '@/app/demo/[name]/ui/checkbox';
import {
  ComboboxCustomCheckbox,
  ComboboxCustomToggle,
  ComboboxDemo,
  ComboboxInline,
  ComboboxMultiSelect,
  ComboboxMultiSelectInline,
  ComboboxSizes,
  combobox,
  examples as comboboxExamples,
} from '@/app/demo/[name]/ui/combobox';
import {
  ContextMenuComposition,
  ContextMenuDemo,
  ContextMenuSizes,
  ContextMenuWithCheckboxes,
  ContextMenuWithRadioGroup,
  ContextMenuWithShortcuts,
  contextMenu,
  examples as contextMenuExamples,
} from '@/app/demo/[name]/ui/context-menu';
import {
  TableOrderedList,
  TableRoadmap,
  TableSimpleList,
  TableUsageMetrics,
  TableUsageSummary,
  dataTable,
  examples as dataTableExamples,
} from '@/app/demo/[name]/ui/data-table';
import {
  DatePickerDemo,
  DatePickerDisabled,
  DatePickerRange,
  DatePickerSizes,
  DatePickerValidation,
  datePicker,
  examples as datePickerExamples,
} from '@/app/demo/[name]/ui/date-picker';
import {
  DialogDemo,
  DialogScrollableContent,
  DialogSizes,
  dialog,
  examples as dialogExamples,
} from '@/app/demo/[name]/ui/dialog';
import {
  DropdownMenuComposition,
  DropdownMenuDemo,
  DropdownMenuSizes,
  DropdownMenuWithCheckboxes,
  DropdownMenuWithRadioGroup,
  DropdownMenuWithShortcuts,
  dropdownMenu,
  examples as dropdownMenuExamples,
} from '@/app/demo/[name]/ui/dropdown-menu';
import {
  FieldDemo,
  FieldOtherVariants,
  FieldSizes,
  FieldStates,
  field,
  examples as fieldExamples,
} from '@/app/demo/[name]/ui/field';
import {
  ReactHookForm,
  TanStackForm,
  form,
  examples as formExamples,
} from '@/app/demo/[name]/ui/form';
import {
  IconColors,
  IconDemo,
  IconSizes,
  IconSpinner,
  icon,
  examples as iconExamples,
} from '@/app/demo/[name]/ui/icon';
import {
  IconShellAll,
  IconShellCustomColor,
  IconShellDemo,
  IconShellHoverable,
  IconShellSizes,
  IconShellTypes,
  IconShellVariants,
  iconShell,
  examples as iconShellExamples,
} from '@/app/demo/[name]/ui/icon-shell';
import {
  InputDemo,
  InputHorizontal,
  InputSizes,
  InputStates,
  InputTypes,
  InputVariants,
  input,
  examples as inputExamples,
} from '@/app/demo/[name]/ui/input';
import {
  InputGroupAffixes,
  InputGroupBothSides,
  InputGroupDeleteOnFocus,
  InputGroupDemo,
  InputGroupLeadingIcon,
  InputGroupSizes,
  InputGroupStatusStates,
  InputGroupTrailing,
  inputGroup,
  examples as inputGroupExamples,
} from '@/app/demo/[name]/ui/input-group';
import {
  LabelDemo,
  LabelDisabled,
  LabelSizes,
  label,
  examples as labelExamples,
} from '@/app/demo/[name]/ui/label';
import {
  NumberFieldBounds,
  NumberFieldDemo,
  NumberFieldSizes,
  NumberFieldStates,
  NumberFieldVariants,
  numberField,
  examples as numberFieldExamples,
} from '@/app/demo/[name]/ui/number-field';
import {
  PopoverAlignment,
  PopoverBasic,
  PopoverControls,
  PopoverDateFilter,
  PopoverEmptyFilter,
  PopoverFacetedFilter,
  PopoverFilterList,
  PopoverForm,
  PopoverMediaPreview,
  PopoverNavigation,
  PopoverRangeFilter,
  PopoverSortList,
  PopoverViewOptions,
  PopoverWidths,
  popover,
  examples as popoverExamples,
} from '@/app/demo/[name]/ui/popover';
import {
  RadioGroupDemo,
  RadioGroupDensity,
  RadioGroupDisabled,
  RadioGroupHorizontal,
  RadioGroupPartialDisabled,
  RadioGroupStates,
  radioGroup,
  examples as radioGroupExamples,
} from '@/app/demo/[name]/ui/radio-group';
import {
  SelectAvatars,
  SelectDemo,
  SelectHorizontal,
  SelectInline,
  SelectMultiple,
  SelectSizes,
  SelectSwitch,
  SelectTagsWrap,
  SelectValidation,
  SelectWithGroups,
  select,
  examples as selectExamples,
} from '@/app/demo/[name]/ui/select';
import {
  SidebarApp,
  SidebarNavMenuDemo,
  SidebarNavRailSizes,
  sidebar,
  examples as sidebarExamples,
} from '@/app/demo/[name]/ui/sidebar';
import {
  SliderComposed,
  SliderDemo,
  SliderInlineInput,
  SliderRange,
  SliderStepsLabeled,
  SliderStepsLabeledRange,
  slider,
  examples as sliderExamples,
} from '@/app/demo/[name]/ui/slider';
import {
  SonnerCustom,
  SonnerDemo,
  SonnerMinWidth,
  SonnerPersistent,
  SonnerVariants,
  SonnerWithAction,
  sonner,
  examples as sonnerExamples,
} from '@/app/demo/[name]/ui/sonner';
import {
  StatisticAlign,
  StatisticDemo,
  StatisticSizes,
  StatisticTrendSentiments,
  StatisticUnitPosition,
  examples as statisticExamples,
} from '@/app/demo/[name]/ui/statistic';
import {
  StepperCustomIndicator,
  StepperDemo,
  StepperOrientation,
  StepperSizes,
  stepper,
  examples as stepperExamples,
} from '@/app/demo/[name]/ui/stepper';
import {
  SwitchChecked,
  SwitchDemo,
  SwitchDisabled,
  SwitchSizes,
  SwitchStates,
  switchComponent,
  examples as switchExamples,
} from '@/app/demo/[name]/ui/switch';
import {
  TableDatasetSchema,
  TableDefault,
  TableDensity,
  TableRowStates,
  table,
  examples as tableExamples,
} from '@/app/demo/[name]/ui/table';
import {
  TabsBaseline,
  TabsCentered,
  TabsCompact,
  TabsDemo,
  TabsDisabled,
  TabsSizes,
  tabs,
  examples as tabsExamples,
} from '@/app/demo/[name]/ui/tabs';
import {
  TagDemo,
  TagDisabled,
  TagPill,
  TagSizes,
  TagVariants,
  TagWithAvatar,
  tag,
  examples as tagExamples,
} from '@/app/demo/[name]/ui/tag';
import {
  TagGroupAvatarDismissable,
  TagGroupDismissable,
  TagToggleGroup,
  tagGroup,
  examples as tagGroupExamples,
} from '@/app/demo/[name]/ui/tag-group';
import {
  TagToggleDemo,
  TagToggleDisabled,
  TagToggleNoIcon,
  TagTogglePill,
  TagToggleSizes,
  TagToggleVariants,
  tagToggle,
  examples as tagToggleExamples,
} from '@/app/demo/[name]/ui/tag-toggle';
import {
  TextareaDemo,
  TextareaDisabled,
  TextareaError,
  TextareaRows,
  TextareaSizes,
  TextareaWithCounter,
  textarea,
  examples as textareaExamples,
} from '@/app/demo/[name]/ui/textarea';
import {
  TimePickerDemo,
  TimePickerInline,
  timePicker,
  examples as timePickerExamples,
} from '@/app/demo/[name]/ui/time-picker';
import {
  ToggleDemo,
  ToggleSizes,
  ToggleToggled,
  ToggleVariants,
  toggle,
  examples as toggleExamples,
} from '@/app/demo/[name]/ui/toggle';
import {
  ToggleGroupDemo,
  ToggleGroupDisabled,
  ToggleGroupIconOnly,
  ToggleGroupLoose,
  ToggleGroupMultiple,
  ToggleGroupSizes,
  ToggleGroupVariants,
  toggleGroup,
  examples as toggleGroupExamples,
} from '@/app/demo/[name]/ui/toggle-group';
import {
  ToolbarBoxed,
  ToolbarComposition,
  ToolbarDemo,
  ToolbarShapes,
  ToolbarSizes,
  ToolbarVertical,
  toolbar,
  examples as toolbarExamples,
} from '@/app/demo/[name]/ui/toolbar';
import {
  TooltipAlignment,
  TooltipDemo,
  TooltipLongContent,
  TooltipPositions,
  tooltip,
  examples as tooltipExamples,
} from '@/app/demo/[name]/ui/tooltip';
import type { ExampleMeta } from '@/lib/registry';

// Legacy Demo interface (old format)
interface Demo {
  name: string;
  previewClassName?: string;
  showInstallation?: boolean;
  showApi?: boolean;
  components?: {
    [name: string]: ReactNode | ReactElement;
  };
}

// New Demo interface with examples support
interface NewDemo extends Demo {
  examples?: ExampleMeta[];
  exampleComponents?: Record<string, () => ReactNode>;
}

// Example component maps for new format demos
export const exampleComponentMaps: Record<
  string,
  Record<string, () => ReactNode>
> = {
  alert: {
    AlertDemo,
    AlertWithButtons,
    AlertLongLayout,
    AlertLongWithButtons,
    AlertVariants,
    AlertWithoutIcon,
  },
  accordion: {
    AccordionDemo,
    AccordionExpandLeft,
    AccordionLarge,
    AccordionLargeExpandLeft,
    AccordionWithoutTrailing,
  },
  'aspect-ratio': {
    AspectRatioDemo,
    AspectRatioLandscapeRatios,
    AspectRatioPortraitRatios,
  },
  avatar: {
    AvatarDemo,
    AvatarSizes,
    AvatarFallbacks,
    AvatarDisabled,
    AvatarWithTooltip,
    AvatarWithCount,
    AvatarWithStatus,
    AvatarGroupStacked,
    AvatarCheckboxList,
    AvatarRadioList,
    AvatarPickerSingle,
    AvatarPickerMultiple,
  },
  badge: {
    BadgeDemo,
    BadgeLabelOnly,
    BadgeNumericSection,
    BadgeStatusSection,
    BadgeIconLabel,
    BadgeDotLabel,
  },
  button: {
    ButtonDemo,
    ButtonVariants,
    ButtonSizes,
    ButtonDisabled,
    ButtonWithIcons,
    ButtonLoading,
    ButtonIconOnly,
    ButtonIconRounded,
    ButtonDropdown,
    ButtonRadiusMode,
  },
  'button-group': {
    ButtonGroupDemo,
    ButtonGroupConfigs,
    ButtonGroupSizes,
    ButtonGroupSplit,
  },
  calendar: {
    CalendarDemo,
    CalendarRange,
    CalendarSizes,
    CalendarPreSelected,
    CalendarDisabledDays,
  },
  card: {
    CardDemo,
    CardWithImage,
    CardWithImageAndData,
    CardSize,
    CardContrast,
    CardOverride,
  },
  checkbox: {
    CheckboxDemo,
    CheckboxGroupItem,
    CheckboxItemSizes,
    CheckboxItemGroup,
    CheckboxItemGroupSection,
    CheckboxHorizontal,
  },
  'date-picker': {
    DatePickerDemo,
    DatePickerRange,
    DatePickerSizes,
    DatePickerValidation,
    DatePickerDisabled,
  },
  dialog: {
    DialogDemo,
    DialogSizes,
    DialogScrollableContent,
  },
  'context-menu': {
    ContextMenuDemo,
    ContextMenuWithShortcuts,
    ContextMenuComposition,
    ContextMenuWithCheckboxes,
    ContextMenuWithRadioGroup,
    ContextMenuSizes,
  },
  'dropdown-menu': {
    DropdownMenuDemo,
    DropdownMenuWithShortcuts,
    DropdownMenuComposition,
    DropdownMenuWithCheckboxes,
    DropdownMenuWithRadioGroup,
    DropdownMenuSizes,
  },
  field: {
    FieldDemo,
    FieldSizes,
    FieldStates,
    FieldOtherVariants,
  },
  form: {
    ReactHookForm,
    TanStackForm,
  },
  icon: {
    IconDemo,
    IconSizes,
    IconColors,
    IconSpinner,
  },
  'icon-shell': {
    IconShellDemo,
    IconShellSizes,
    IconShellVariants,
    IconShellTypes,
    IconShellAll,
    IconShellCustomColor,
    IconShellHoverable,
  },
  input: {
    InputDemo,
    InputVariants,
    InputSizes,
    InputStates,
    InputTypes,
    InputHorizontal,
  },
  'input-group': {
    InputGroupDemo,
    InputGroupLeadingIcon,
    InputGroupTrailing,
    InputGroupBothSides,
    InputGroupAffixes,
    InputGroupSizes,
    InputGroupStatusStates,
    InputGroupDeleteOnFocus,
  },
  'number-field': {
    NumberFieldDemo,
    NumberFieldBounds,
    NumberFieldVariants,
    NumberFieldSizes,
    NumberFieldStates,
  },
  combobox: {
    ComboboxDemo,
    ComboboxSizes,
    ComboboxInline,
    ComboboxCustomCheckbox,
    ComboboxCustomToggle,
    ComboboxMultiSelect,
    ComboboxMultiSelectInline,
  },
  label: {
    LabelDemo,
    LabelSizes,
    LabelDisabled,
  },
  popover: {
    PopoverBasic,
    PopoverForm,
    PopoverMediaPreview,
    PopoverControls,
    PopoverNavigation,
    PopoverFacetedFilter,
    PopoverRangeFilter,
    PopoverDateFilter,
    PopoverViewOptions,
    PopoverSortList,
    PopoverFilterList,
    PopoverEmptyFilter,
    PopoverWidths,
    PopoverAlignment,
  },
  'radio-group': {
    RadioGroupDemo,
    RadioGroupDensity,
    RadioGroupHorizontal,
    RadioGroupStates,
    RadioGroupDisabled,
    RadioGroupPartialDisabled,
  },
  'toggle-group': {
    ToggleGroupDemo,
    ToggleGroupVariants,
    ToggleGroupSizes,
    ToggleGroupIconOnly,
    ToggleGroupDisabled,
    ToggleGroupMultiple,
    ToggleGroupLoose,
  },
  select: {
    SelectDemo,
    SelectInline,
    SelectSizes,
    SelectHorizontal,
    SelectValidation,
    SelectMultiple,
    SelectTagsWrap,
    SelectWithGroups,
    SelectSwitch,
    SelectAvatars,
  },
  sidebar: {
    SidebarApp,
    SidebarNavRailSizes,
    SidebarNavMenuDemo,
  },
  slider: {
    SliderDemo,
    SliderComposed,
    SliderInlineInput,
    SliderRange,
    SliderStepsLabeled,
    SliderStepsLabeledRange,
  },
  statistic: {
    StatisticDemo,
    StatisticSizes,
    StatisticAlign,
    StatisticUnitPosition,
    StatisticTrendSentiments,
  },
  stepper: {
    StepperDemo,
    StepperSizes,
    StepperOrientation,
    StepperCustomIndicator,
  },
  sonner: {
    SonnerDemo,
    SonnerVariants,
    SonnerWithAction,
    SonnerCustom,
    SonnerPersistent,
    SonnerMinWidth,
  },
  switch: {
    SwitchDemo,
    SwitchSizes,
    SwitchChecked,
    SwitchDisabled,
    SwitchStates,
  },
  'data-table': {
    TableSimpleList,
    TableOrderedList,
    TableUsageMetrics,
    TableUsageSummary,
    TableRoadmap,
  },
  table: {
    TableDefault,
    TableRowStates,
    TableDensity,
    TableDatasetSchema,
  },
  tabs: {
    TabsDemo,
    TabsSizes,
    TabsBaseline,
    TabsCentered,
    TabsCompact,
    TabsDisabled,
  },
  tag: {
    TagDemo,
    TagVariants,
    TagPill,
    TagSizes,
    TagWithAvatar,
    TagDisabled,
  },
  'tag-group': {
    TagGroupDismissable,
    TagGroupAvatarDismissable,
    TagToggleGroup,
  },
  'tag-toggle': {
    TagToggleDemo,
    TagToggleVariants,
    TagTogglePill,
    TagToggleSizes,
    TagToggleNoIcon,
    TagToggleDisabled,
  },
  textarea: {
    TextareaDemo,
    TextareaSizes,
    TextareaDisabled,
    TextareaRows,
    TextareaWithCounter,
    TextareaError,
  },
  'time-picker': {
    TimePickerDemo,
    TimePickerInline,
  },
  toggle: {
    ToggleDemo,
    ToggleVariants,
    ToggleSizes,
    ToggleToggled,
  },
  toolbar: {
    ToolbarDemo,
    ToolbarBoxed,
    ToolbarShapes,
    ToolbarSizes,
    ToolbarVertical,
    ToolbarComposition,
  },
  tooltip: {
    TooltipDemo,
    TooltipPositions,
    TooltipAlignment,
    TooltipLongContent,
  },
};

// Example metadata for new format demos
export const examplesMeta: Record<string, ExampleMeta[]> = {
  alert: alertExamples,
  accordion: accordionExamples,
  'aspect-ratio': aspectRatioExamples,
  avatar: avatarExamples,
  badge: badgeExamples,
  button: buttonExamples,
  'button-group': buttonGroupExamples,
  calendar: calendarExamples,
  card: cardExamples,
  checkbox: checkboxExamples,
  'date-picker': datePickerExamples,
  dialog: dialogExamples,
  'context-menu': contextMenuExamples,
  'dropdown-menu': dropdownMenuExamples,
  field: fieldExamples,
  form: formExamples,
  icon: iconExamples,
  'icon-shell': iconShellExamples,
  input: inputExamples,
  'input-group': inputGroupExamples,
  'number-field': numberFieldExamples,
  combobox: comboboxExamples,
  label: labelExamples,
  popover: popoverExamples,
  'radio-group': radioGroupExamples,
  'toggle-group': toggleGroupExamples,
  select: selectExamples,
  sidebar: sidebarExamples,
  slider: sliderExamples,
  statistic: statisticExamples,
  stepper: stepperExamples,
  sonner: sonnerExamples,
  switch: switchExamples,
  'data-table': dataTableExamples,
  table: tableExamples,
  tabs: tabsExamples,
  tag: tagExamples,
  'tag-group': tagGroupExamples,
  'tag-toggle': tagToggleExamples,
  textarea: textareaExamples,
  'time-picker': timePickerExamples,
  toggle: toggleExamples,
  toolbar: toolbarExamples,
  tooltip: tooltipExamples,
};

// All demos - all now use new format
export const demos: { [name: string]: Demo | NewDemo } = {
  alert: {
    ...alert,
    examples: alertExamples,
    exampleComponents: exampleComponentMaps.alert,
  },
  accordion: {
    ...accordion,
    examples: accordionExamples,
    exampleComponents: exampleComponentMaps.accordion,
  },
  'aspect-ratio': {
    ...aspectRatio,
    examples: aspectRatioExamples,
    exampleComponents: exampleComponentMaps['aspect-ratio'],
  },
  avatar: {
    ...avatar,
    examples: avatarExamples,
    exampleComponents: exampleComponentMaps.avatar,
  },
  badge: {
    ...badge,
    examples: badgeExamples,
    exampleComponents: exampleComponentMaps.badge,
  },
  button: {
    ...button,
    examples: buttonExamples,
    exampleComponents: exampleComponentMaps.button,
  },
  'button-group': {
    ...buttonGroup,
    examples: buttonGroupExamples,
    exampleComponents: exampleComponentMaps['button-group'],
  },
  calendar: {
    ...calendar,
    examples: calendarExamples,
    exampleComponents: exampleComponentMaps.calendar,
  },
  card: {
    ...card,
    examples: cardExamples,
    exampleComponents: exampleComponentMaps.card,
  },
  checkbox: {
    ...checkbox,
    examples: checkboxExamples,
    exampleComponents: exampleComponentMaps.checkbox,
  },
  'date-picker': {
    ...datePicker,
    examples: datePickerExamples,
    exampleComponents: exampleComponentMaps['date-picker'],
  },
  dialog: {
    ...dialog,
    examples: dialogExamples,
    exampleComponents: exampleComponentMaps.dialog,
  },
  'context-menu': {
    ...contextMenu,
    examples: contextMenuExamples,
    exampleComponents: exampleComponentMaps['context-menu'],
  },
  'dropdown-menu': {
    ...dropdownMenu,
    examples: dropdownMenuExamples,
    exampleComponents: exampleComponentMaps['dropdown-menu'],
  },
  field: {
    ...field,
    examples: fieldExamples,
    exampleComponents: exampleComponentMaps.field,
  },
  form: {
    ...form,
    examples: formExamples,
    exampleComponents: exampleComponentMaps.form,
  },
  icon: {
    ...icon,
    examples: iconExamples,
    exampleComponents: exampleComponentMaps.icon,
  },
  'icon-shell': {
    ...iconShell,
    examples: iconShellExamples,
    exampleComponents: exampleComponentMaps['icon-shell'],
  },
  input: {
    ...input,
    examples: inputExamples,
    exampleComponents: exampleComponentMaps.input,
  },
  'input-group': {
    ...inputGroup,
    examples: inputGroupExamples,
    exampleComponents: exampleComponentMaps['input-group'],
  },
  'number-field': {
    ...numberField,
    examples: numberFieldExamples,
    exampleComponents: exampleComponentMaps['number-field'],
  },
  combobox: {
    ...combobox,
    examples: comboboxExamples,
    exampleComponents: exampleComponentMaps.combobox,
  },
  label: {
    ...label,
    examples: labelExamples,
    exampleComponents: exampleComponentMaps.label,
  },
  popover: {
    ...popover,
    examples: popoverExamples,
    exampleComponents: exampleComponentMaps.popover,
  },
  'radio-group': {
    ...radioGroup,
    examples: radioGroupExamples,
    exampleComponents: exampleComponentMaps['radio-group'],
  },
  'toggle-group': {
    ...toggleGroup,
    examples: toggleGroupExamples,
    exampleComponents: exampleComponentMaps['toggle-group'],
  },
  select: {
    ...select,
    examples: selectExamples,
    exampleComponents: exampleComponentMaps.select,
  },
  sidebar: {
    ...sidebar,
    examples: sidebarExamples,
    exampleComponents: exampleComponentMaps.sidebar,
  },
  slider: {
    ...slider,
    examples: sliderExamples,
    exampleComponents: exampleComponentMaps.slider,
  },
  statistic: {
    name: 'statistic',
    examples: statisticExamples,
    exampleComponents: exampleComponentMaps.statistic,
  },
  stepper: {
    ...stepper,
    examples: stepperExamples,
    exampleComponents: exampleComponentMaps.stepper,
  },
  sonner: {
    ...sonner,
    examples: sonnerExamples,
    exampleComponents: exampleComponentMaps.sonner,
  },
  switch: {
    ...switchComponent,
    examples: switchExamples,
    exampleComponents: exampleComponentMaps.switch,
  },
  'data-table': {
    ...dataTable,
    examples: dataTableExamples,
    exampleComponents: exampleComponentMaps['data-table'],
  },
  table: {
    ...table,
    examples: tableExamples,
    exampleComponents: exampleComponentMaps.table,
  },
  tabs: {
    ...tabs,
    examples: tabsExamples,
    exampleComponents: exampleComponentMaps.tabs,
  },
  tag: {
    ...tag,
    examples: tagExamples,
    exampleComponents: exampleComponentMaps.tag,
  },
  'tag-group': {
    ...tagGroup,
    examples: tagGroupExamples,
    exampleComponents: exampleComponentMaps['tag-group'],
  },
  'tag-toggle': {
    ...tagToggle,
    examples: tagToggleExamples,
    exampleComponents: exampleComponentMaps['tag-toggle'],
  },
  textarea: {
    ...textarea,
    examples: textareaExamples,
    exampleComponents: exampleComponentMaps.textarea,
  },
  'time-picker': {
    ...timePicker,
    examples: timePickerExamples,
    exampleComponents: exampleComponentMaps['time-picker'],
  },
  toggle: {
    ...toggle,
    examples: toggleExamples,
    exampleComponents: exampleComponentMaps.toggle,
  },
  toolbar: {
    ...toolbar,
    examples: toolbarExamples,
    exampleComponents: exampleComponentMaps.toolbar,
  },
  tooltip: {
    ...tooltip,
    examples: tooltipExamples,
    exampleComponents: exampleComponentMaps.tooltip,
  },
};
