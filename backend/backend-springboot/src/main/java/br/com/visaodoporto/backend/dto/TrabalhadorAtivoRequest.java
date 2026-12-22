package br.com.visaodoporto.backend.dto;

import jakarta.validation.constraints.NotNull;

/** Corpo de PATCH /api/trabalhadores/{id}/ativo: {"ativo": true} ou {"ativo": false}. */
public record TrabalhadorAtivoRequest(@NotNull Boolean ativo) {}
