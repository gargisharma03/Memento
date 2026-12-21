export interface ControlInfo {
  label: string;
  explanation: string;
  safetyNote?: string;
}

export interface ApplianceGuideData {
  applianceId: string;
  name: string;
  keywords: string[];
  controls: Record<string, ControlInfo>;
  quickSteps: string[];
}

export const APPLIANCES: ApplianceGuideData[] = [
  {
    applianceId: "microwave",
    name: "Microwave",
    keywords: ["start", "stop", "cancel", "defrost", "timer", "power", "30s"],
    controls: {
      start: {
        label: "Start",
        explanation: "Starts heating with the currently selected time and power level.",
      },
      stop: {
        label: "Stop / Cancel",
        explanation: "Pauses heating. Press twice to clear the timer.",
      },
      defrost: {
        label: "Defrost",
        explanation: "Thaws frozen food using lower power.",
        safetyNote: "Remove metal foil or sealed containers before defrosting.",
      },
      timer: {
        label: "Timer",
        explanation: "Sets a countdown timer without turning on heating.",
      },
      power: {
        label: "Power",
        explanation: "Adjusts heating intensity from low to high.",
      },
    },
    quickSteps: [
      "Place your microwave-safe bowl inside and close the door firmly.",
      "Press Start or the 30 second quick button to begin heating.",
      "Wait until the beep finishes before opening the door.",
      "Use a dry cloth or mitt if the container feels hot.",
    ],
  },
  {
    applianceId: "washing-machine",
    name: "Washing Machine",
    keywords: ["power", "start", "pause", "wash", "rinse", "spin", "quick"],
    controls: {
      power: {
        label: "Power",
        explanation: "Turns the washing machine on or off.",
      },
      start: {
        label: "Start / Pause",
        explanation: "Begins or pauses the selected wash cycle.",
      },
      quick: {
        label: "Quick Wash",
        explanation: "Runs a shorter wash cycle for lightly soiled clothes.",
      },
      spin: {
        label: "Spin",
        explanation: "Removes excess water from clothes at the end of the cycle.",
        safetyNote: "Wait for the drum to stop completely before opening the lid or door.",
      },
      rinse: {
        label: "Rinse",
        explanation: "Rinses detergent out of clothes.",
      },
    },
    quickSteps: [
      "Load clothes loosely and add detergent to the dispenser.",
      "Close the door and press Power.",
      "Select Quick Wash or your preferred cycle.",
      "Press Start to begin the wash.",
    ],
  },
];