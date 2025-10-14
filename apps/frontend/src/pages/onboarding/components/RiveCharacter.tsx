// src/pages/onboarding/components/RiveCharacter.tsx
import React from "react";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";

type Props = {
  src: string;
  stateMachine?: string;
  className?: string;
  style?: React.CSSProperties;
};

export default function RiveCharacter({
  src,
  stateMachine = "State Machine 1",
  className,
  style,
}: Props) {
  const { RiveComponent } = useRive({
    src,
    stateMachines: stateMachine,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  return (
    <div
      className={className}
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        ...style,
      }}
    >
      <RiveComponent />
    </div>
  );
}
