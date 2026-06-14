declare global {
  interface BaseApiResponse {
    success: boolean;
    message: string;
  }

  type SVGProps = React.SVGProps<SVGSVGElement>;
}

export {};
