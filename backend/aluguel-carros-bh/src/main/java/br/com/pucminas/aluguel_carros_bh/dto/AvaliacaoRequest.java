package br.com.pucminas.aluguel_carros_bh.dto;

import br.com.pucminas.aluguel_carros_bh.model.Parecer;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AvaliacaoRequest(
        @NotNull Parecer parecer,
        @Size(max = 2000) String observacao
) {
}
