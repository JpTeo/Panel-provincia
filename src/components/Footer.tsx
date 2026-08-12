"use client";

import React from "react";

const Footer: React.FC = () => {
  const logos = [
    "fondos-b.svg",
    "bursatil-b.svg",
    "servicios-b.svg",
    "fideicomisos-b.svg",
  ];
  return (
    <>
      {/* FOOTER */}
      <footer className="w-full bg-primary py-8 sm:py-10 px-4 sm:px-10 lg:px-28 font-encode-sans text-white">
        {/* Logos & Socials */}
        <div className="flex flex-col md:flex-row justify-between gap-8 sm:gap-8 mb-2 md:mb-8">
          <div className="flex items-center gap-4 sm:gap-6 justify-center hidden md:flex">
            {logos.map((logo) => (
              <img src={logo} alt="Banco Provincia" height={36} />
            ))}
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mb-2">
          {/* Asesores Comerciales */}
          <div className="text md:text-left md:border-r md:border-white/40 md:pr-6">
            <h4 className="font-semibold text-sm sm:text-base mb-2">
              Gestion y seguimiento de tickets de mantenimineto para Provincia
              Servicios Financieros
            </h4>
            <a className="text-[12px] sm:text-sm leading-snug">
              Desarrollo a cargo de{" "}
              <a
                href="https://teo.coop.ar/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Teo Coop"
                className="underline"
              >
                Teo Coop
              </a>
              <br />
            </a>
          </div>

          {/* Línea horizontal solo en mobile */}
          <hr className="block md:hidden border-white/40" />

          {/* Oficinas Centrales */}
          <div className="text md:text-left md:border-r md:border-white/40 md:px-6">
            <h4 className="font-semibold text-sm sm:text-base mb-2">
              Contactos
            </h4>
            <p className="text-[12px] sm:text-sm leading-snug">
              Malena Romero: 11 6587-9655
              <br />
              <span className="break-all">maalena456@gmail.com</span>
              <br />
              Juan Pablo Palacios: 11 6023-1604
              <br />
              <span className="break-all">juanp.palacios92@gmail.com</span>
            </p>
          </div>

          {/* Línea horizontal solo en mobile */}
          <hr className="block md:hidden border-white/40" />

          {/* Consultas o Denuncias */}
          <div className="flex items-start justify-center md:pl-6">
            <a
              href="https://teo.coop.ar/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Teo Coop"
            >
              <img
                src="teo-blanco.png"
                alt="LinkedIn"
                width={100}
                height={100}
              />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
