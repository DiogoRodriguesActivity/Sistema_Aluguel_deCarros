package br.com.pucminas.aluguel_carros_bh.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record ContratoCreditoRequest(
        @NotNull @DecimalMin("0.01") BigDecimal valor,
        @NotNull @DecimalMin("0.0") BigDecimal taxaJuros,
        @Min(1) int parcelas
) {
}
