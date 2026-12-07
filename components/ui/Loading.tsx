import Spinner from "../icons/Spinner";

export function Loading({ children }: { children?: React.ReactNode }) {
  return (
    <span className="mx-auto my-4 flex items-center justify-center gap-2 text-lg">
      <Spinner className="h-5 w-5" />
      {children}
    </span>
  );
}

export default Loading;
