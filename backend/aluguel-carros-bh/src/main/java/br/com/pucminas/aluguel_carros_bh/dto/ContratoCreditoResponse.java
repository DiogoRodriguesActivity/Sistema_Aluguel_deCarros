package br.com.pucminas.aluguel_carros_bh.dto;

import br.com.pucminas.aluguel_carros_bh.model.ContratoCredito;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ContratoCreditoResponse(
        Long id,
        Long pedidoId,
        Long bancoId,
        BigDecimal valor,
        BigDecimal taxaJuros,
        int parcelas,
        LocalDate data
) {
    public static ContratoCreditoResponse de(ContratoCredito contrato) {
        return new ContratoCreditoResponse(
                contrato.getId(),
                contrato.getPedido().getId(),
                contrato.getBanco().getId(),
                contrato.getValor(),
                contrato.getTaxaJuros(),
                contrato.getParcelas(),
                contrato.getData()
        );
    }
}
