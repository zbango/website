import { Column, Heading, Icon, Row, Text } from "@once-ui-system/core";
import Image from "next/image";
import { CommandConsole } from "@/components/interaction/command-console";
import { profile } from "@/content/portfolio";

export default function Home() {
  const [firstName, ...lastName] = profile.name.split(" ");

  return (
    <main id="main" tabIndex={-1} className="shell workspace">
      <CommandConsole
        intro={
          <div className="intro">
            <div className="intro-art" aria-hidden="true">
              <Image
                src="/portfolio-aperture.webp"
                alt=""
                width={900}
                height={900}
                sizes="(max-width: 680px) 390px, 570px"
                preload
              />
            </div>
            <Column className="intro-copy" gap="20">
              <Text className="eyebrow">Personal portfolio</Text>
              <Heading as="h1" className="intro-title">
                {firstName} <em>{lastName.join(" ")}</em>
              </Heading>
              <Text as="p" className="intro-role">
                {profile.headline}
              </Text>
              <Text as="p" className="intro-description">
                I build full-stack applications and serverless systems.
              </Text>
              <Row gap="8" vertical="center" className="intro-location">
                <Icon name="mapPin" size="xs" aria-hidden="true" />
                <Text>{profile.location}</Text>
              </Row>
            </Column>
          </div>
        }
      />
    </main>
  );
}
