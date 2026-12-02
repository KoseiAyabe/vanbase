export const USERNAME_MIN_LENGTH = 2;
export const USERNAME_MAX_LENGTH = 20;

export type UsernameValidationResult = {
  value: string;
  error?: string;
};

export function normalizeUsername(input: string): UsernameValidationResult {
  const trimmed = input.trim();

  if (!trimmed) {
    return { value: "", error: "ユーザ名を入力してください。" };
  }

  if (
    trimmed.length < USERNAME_MIN_LENGTH ||
    trimmed.length > USERNAME_MAX_LENGTH
  ) {
    return {
      value: trimmed,
      error: "ユーザ名は2〜20文字で入力してください。",
    };
  }

  if (/\s/.test(trimmed)) {
    return { value: trimmed, error: "空白を含めないでください。" };
  }

  return { value: trimmed };
}
