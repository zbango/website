import { CommandConsole } from "@/components/interaction/command-console";
import { Column, Heading, Text } from "@once-ui-system/core";

export default function Home() {
  return (
    <main id="main" className="shell">
      <Column as="section" className="hero" gap="20">
        <Text className="eyebrow">Software Engineer &amp; AI Student</Text>
        <Heading as="h1" className="hero-title">
          Steven <span>Tabango.</span>
        </Heading>
        <Text as="p" className="hero-copy">
          Explore my projects, technical interests, and ways to get in touch.
        </Text>
      </Column>
      <CommandConsole />
    </main>
  );
}
