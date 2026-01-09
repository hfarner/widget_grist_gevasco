"use client";

import { FC, ReactNode } from "react";

export const Footer: FC<{
  dataSource: ReactNode;
}> = ({ dataSource }) => {
  return (
    <footer className="smaller">
      Source de la donnée : {dataSource}
      <br />
      Un retour à nous faire ? Créez une issue sur{" "}
      <a
        title="Lien github - ouvre une nouvelle fenêtre"
        href="https://github.com/hfarner/grist-custom-widgets-fr-importpdfform"
        target="_blank"
      >
        Github
      </a>{" "}
      OU envoyez nous un mail sur{" "}
      <a href="mailto:herve.farner@ac-montpellier.fr">herve.farner@ac-montpellier.fr</a>
    </footer>
  );
};
