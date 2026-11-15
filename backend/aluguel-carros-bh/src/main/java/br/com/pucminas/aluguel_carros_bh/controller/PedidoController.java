package br.com.pucminas.aluguel_carros_bh.controller;

import br.com.pucminas.aluguel_carros_bh.dto.PedidoRequest;
import br.com.pucminas.aluguel_carros_bh.dto.PedidoResponse;
import br.com.pucminas.aluguel_carros_bh.dto.AvaliacaoRequest;
import br.com.pucminas.aluguel_carros_bh.dto.AvaliacaoResponse;
import br.com.pucminas.aluguel_carros_bh.dto.ContratoCreditoRequest;
import br.com.pucminas.aluguel_carros_bh.dto.ContratoCreditoResponse;
import br.com.pucminas.aluguel_carros_bh.security.Acesso;
import br.com.pucminas.aluguel_carros_bh.service.PedidoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pedidos")
@RequiredArgsConstructor
public class PedidoController {

    private final PedidoService pedidoService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoResponse criar(@Valid @RequestBody PedidoRequest req, @AuthenticationPrincipal Jwt jwt) {
        return pedidoService.criar(Acesso.id(jwt), req.automovelId());
    }

    @GetMapping("/meus")
    public List<PedidoResponse> meus(@AuthenticationPrincipal Jwt jwt) {
        return pedidoService.meus(Acesso.id(jwt));
    }

    @GetMapping
    public List<PedidoResponse> todos() {
        return pedidoService.todos();
    }

    @GetMapping("/{id}")
    public PedidoResponse buscar(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        return pedidoService.buscar(id, Acesso.id(jwt), Acesso.agente(jwt));
    }

    @PutMapping("/{id}")
    public PedidoResponse alterar(@PathVariable Long id, @Valid @RequestBody PedidoRequest req,
                                  @AuthenticationPrincipal Jwt jwt) {
        return pedidoService.alterar(id, Acesso.id(jwt), req.automovelId());
    }

    @PatchMapping("/{id}/cancelar")
    public PedidoResponse cancelar(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        return pedidoService.cancelar(id, Acesso.id(jwt));
    }

    @PatchMapping("/{id}/analise")
    public PedidoResponse iniciarAnalise(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        return pedidoService.iniciarAnalise(id, Acesso.id(jwt));
    }

    @PostMapping("/{id}/avaliacao")
    public AvaliacaoResponse avaliar(@PathVariable Long id, @Valid @RequestBody AvaliacaoRequest req,
                                     @AuthenticationPrincipal Jwt jwt) {
        return pedidoService.avaliar(id, Acesso.id(jwt), req);
    }

    @PostMapping("/{id}/contrato")
    @ResponseStatus(HttpStatus.CREATED)
    public ContratoCreditoResponse criarContrato(@PathVariable Long id,
                                                 @Valid @RequestBody ContratoCreditoRequest req,
                                                 @AuthenticationPrincipal Jwt jwt) {
        return pedidoService.criarContrato(id, Acesso.id(jwt), req);
    }
}