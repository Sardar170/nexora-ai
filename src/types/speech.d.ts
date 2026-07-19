type NexoraSpeechRecognitionAlternative = {
  transcript: string;
};

type NexoraSpeechRecognitionResult = {
  0: NexoraSpeechRecognitionAlternative;
};

type NexoraSpeechRecognitionEvent = {
  results: {
    [index: number]: NexoraSpeechRecognitionResult;
    length: number;
  };
};

type NexoraSpeechRecognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: NexoraSpeechRecognitionEvent) => void) | null;
  onend: (() => void) | null;
};

type NexoraSpeechRecognitionConstructor = new () => NexoraSpeechRecognition;

interface Window {
  SpeechRecognition?: NexoraSpeechRecognitionConstructor;
  webkitSpeechRecognition?: NexoraSpeechRecognitionConstructor;
}
