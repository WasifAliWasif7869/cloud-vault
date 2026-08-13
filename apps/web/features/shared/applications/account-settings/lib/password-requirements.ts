export type PasswordRequirement = {
  id: string;
  label: string;
  test: (password: string) => boolean;
};

export const PASSWORD_REQUIREMENTS: PasswordRequirement[] = [
  {
    id: "length",
    label: "Between 8 and 32 characters",
    test: (password) => password.length >= 8 && password.length <= 32,
  },
  {
    id: "lowercase",
    label: "One lowercase letter (a-z)",
    test: (password) => /[a-z]/.test(password),
  },
  {
    id: "uppercase",
    label: "One uppercase letter (A-Z)",
    test: (password) => /[A-Z]/.test(password),
  },
  {
    id: "number",
    label: "One number (0-9)",
    test: (password) => /\d/.test(password),
  },
  {
    id: "special",
    label: "One special character (@ $ ! % * ? &)",
    test: (password) => /[@$!%*?&]/.test(password),
  },
  {
    id: "allowed",
    label: "Only letters, numbers and @ $ ! % * ? &",
    test: (password) => /^[A-Za-z\d@$!%*?&]+$/.test(password),
  },
];
