import Hero from "@/components/home/Hero";
import SelectedWorks from "@/components/home/SelectedWorks";
import AboutPreview from "@/components/home/AboutPreview";
import Arsenal from "@/components/home/Arsenal";
import ContactCta from "@/components/home/ContactCta";

export default function Home() {
  return (
    <>
      <Hero />
      <SelectedWorks />
      <AboutPreview />
      <Arsenal />
      <ContactCta />
    </>
  );
}
